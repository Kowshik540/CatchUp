import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import Contact from "../models/Contact.js";
import Status from "../models/Status.js";

// POST /api/status
export const createStatus = async (req, res) => {
  try {
    const { type, content, caption, backgroundColor } = req.body;
    const userId = req.user._id;

    if (!type || !content) return res.status(400).json({ message: "Type and content required" });

    let finalContent = content;
    if (type === "image") {
      const up = await cloudinary.uploader.upload(content, { resource_type: "image" });
      finalContent = up.secure_url;
    }

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const status = await Status.create({
      userId,
      type,
      content: finalContent,
      caption: caption || "",
      backgroundColor: backgroundColor || "#1e293b",
      expiresAt,
    });

    const populated = await status.populate("userId", "fullName profilePic");

    // Notify contacts
    const contacts = await Contact.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
      status: "accepted",
    });

    contacts.forEach((c) => {
      const otherId =
        c.senderId.toString() === userId.toString()
          ? c.receiverId.toString()
          : c.senderId.toString();
      const sid = getReceiverSocketId(otherId);
      if (sid) io.to(sid).emit("newStatus", populated);
    });

    res.status(201).json(populated);
  } catch (error) {
    console.error("createStatus:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/status — statuses from contacts
export const getContactStatuses = async (req, res) => {
  try {
    const myId = req.user._id;

    // Get accepted contact IDs
    const contacts = await Contact.find({
      $or: [{ senderId: myId }, { receiverId: myId }],
      status: "accepted",
    });

    const contactIds = contacts.map((c) =>
      c.senderId.toString() === myId.toString() ? c.receiverId : c.senderId
    );

    // Include own statuses
    const allIds = [myId, ...contactIds];

    const statuses = await Status.find({
      userId: { $in: allIds },
      expiresAt: { $gt: new Date() },
    })
      .populate("userId", "fullName profilePic")
      .sort({ createdAt: -1 });

    // Group by user
    const grouped = {};
    statuses.forEach((s) => {
      const uid = s.userId._id.toString();
      if (!grouped[uid]) {
        grouped[uid] = {
          user: s.userId,
          statuses: [],
          hasUnseen: false,
        };
      }
      grouped[uid].statuses.push(s);
      if (!s.viewedBy.includes(myId)) grouped[uid].hasUnseen = true;
    });

    res.status(200).json(Object.values(grouped));
  } catch (error) {
    console.error("getContactStatuses:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/status/:statusId/view
export const viewStatus = async (req, res) => {
  try {
    const { statusId } = req.params;
    const myId = req.user._id;

    const status = await Status.findById(statusId);
    if (!status) return res.status(404).json({ message: "Status not found" });

    if (!status.viewedBy.some((id) => id.toString() === myId.toString())) {
      status.viewedBy.push(myId);
      await status.save();
    }

    res.status(200).json({ viewed: true });
  } catch (error) {
    console.error("viewStatus:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/status/:statusId
export const deleteStatus = async (req, res) => {
  try {
    const { statusId } = req.params;
    const myId = req.user._id;

    const status = await Status.findById(statusId);
    if (!status) return res.status(404).json({ message: "Status not found" });
    if (status.userId.toString() !== myId.toString()) {
      return res.status(403).json({ message: "Not your status" });
    }

    await status.deleteOne();
    res.status(200).json({ message: "Status deleted" });
  } catch (error) {
    console.error("deleteStatus:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
