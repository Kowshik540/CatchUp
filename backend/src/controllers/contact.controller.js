import Contact from "../models/Contact.js";
import User from "../models/User.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

// GET /api/contacts/search?query=...
export const searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    const myId = req.user._id;

    if (!query || query.trim().length < 1) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const regex = new RegExp(query.trim(), "i");

    const users = await User.find({
      _id: { $ne: myId },
      $or: [{ fullName: regex }, { email: regex }],
    })
      .select("_id fullName email profilePic lastSeen")
      .limit(20);

    // Attach contact status for each found user relative to current user
    const contactStatuses = await Contact.find({
      $or: [
        { senderId: myId, receiverId: { $in: users.map((u) => u._id) } },
        { receiverId: myId, senderId: { $in: users.map((u) => u._id) } },
      ],
    });

    const statusMap = {};
    contactStatuses.forEach((c) => {
      const otherId =
        c.senderId.toString() === myId.toString()
          ? c.receiverId.toString()
          : c.senderId.toString();
      statusMap[otherId] = {
        status: c.status,
        direction: c.senderId.toString() === myId.toString() ? "sent" : "received",
        contactId: c._id,
      };
    });

    const result = users.map((u) => ({
      ...u.toObject(),
      contactStatus: statusMap[u._id.toString()] || null,
    }));

    res.status(200).json(result);
  } catch (error) {
    console.log("Error in searchUsers:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/contacts/request/:userId
export const sendContactRequest = async (req, res) => {
  try {
    const senderId = req.user._id;
    const receiverId = req.params.userId;

    if (senderId.toString() === receiverId) {
      return res.status(400).json({ message: "Cannot send a request to yourself" });
    }

    const receiverExists = await User.exists({ _id: receiverId });
    if (!receiverExists) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if any contact relationship already exists (either direction)
    const existing = await Contact.findOne({
      $or: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId },
      ],
    });

    if (existing) {
      if (existing.status === "accepted") {
        return res.status(400).json({ message: "Already a contact" });
      }
      if (existing.status === "pending") {
        return res.status(400).json({ message: "Contact request already sent" });
      }
      if (existing.status === "rejected") {
        // Allow re-sending after rejection — reset the record
        existing.senderId = senderId;
        existing.receiverId = receiverId;
        existing.status = "pending";
        await existing.save();

        // Notify receiver via socket
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("contactRequest", {
            from: req.user,
            contactId: existing._id,
          });
        }

        return res.status(200).json(existing);
      }
    }

    const contact = await Contact.create({ senderId, receiverId });

    // Notify receiver via socket
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("contactRequest", {
        from: req.user,
        contactId: contact._id,
      });
    }

    res.status(201).json(contact);
  } catch (error) {
    console.log("Error in sendContactRequest:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// PATCH /api/contacts/accept/:userId
export const acceptContactRequest = async (req, res) => {
  try {
    const myId = req.user._id;
    const senderId = req.params.userId;

    const contact = await Contact.findOne({
      senderId,
      receiverId: myId,
      status: "pending",
    });

    if (!contact) {
      return res.status(404).json({ message: "Contact request not found" });
    }

    contact.status = "accepted";
    await contact.save();

    // Notify the original sender via socket
    const senderSocketId = getReceiverSocketId(senderId);
    if (senderSocketId) {
      io.to(senderSocketId).emit("contactAccepted", {
        by: req.user,
        contactId: contact._id,
      });
    }

    res.status(200).json(contact);
  } catch (error) {
    console.log("Error in acceptContactRequest:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// PATCH /api/contacts/reject/:userId
export const rejectContactRequest = async (req, res) => {
  try {
    const myId = req.user._id;
    const senderId = req.params.userId;

    const contact = await Contact.findOne({
      senderId,
      receiverId: myId,
      status: "pending",
    });

    if (!contact) {
      return res.status(404).json({ message: "Contact request not found" });
    }

    contact.status = "rejected";
    await contact.save();

    res.status(200).json({ message: "Contact request rejected" });
  } catch (error) {
    console.log("Error in rejectContactRequest:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/contacts — all accepted contacts
export const getAcceptedContacts = async (req, res) => {
  try {
    const myId = req.user._id;

    const contacts = await Contact.find({
      $or: [{ senderId: myId }, { receiverId: myId }],
      status: "accepted",
    })
      .populate("senderId", "fullName email profilePic lastSeen")
      .populate("receiverId", "fullName email profilePic lastSeen");

    // Return the "other" user in each contact pair
    const contactUsers = contacts.map((c) => {
      return c.senderId._id.toString() === myId.toString() ? c.receiverId : c.senderId;
    });

    res.status(200).json(contactUsers);
  } catch (error) {
    console.log("Error in getAcceptedContacts:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/contacts/requests — incoming pending requests
export const getPendingRequests = async (req, res) => {
  try {
    const myId = req.user._id;

    const pending = await Contact.find({
      receiverId: myId,
      status: "pending",
    }).populate("senderId", "fullName email profilePic lastSeen");

    res.status(200).json(pending);
  } catch (error) {
    console.log("Error in getPendingRequests:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
