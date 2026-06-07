import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import Group from "../models/Group.js";
import Message from "../models/Message.js";
import Contact from "../models/Contact.js";

function emitToGroup(members, event, data, excludeId) {
  members.forEach(({ userId }) => {
    if (excludeId && userId.toString() === excludeId.toString()) return;
    const sid = getReceiverSocketId(userId.toString());
    if (sid) io.to(sid).emit(event, data);
  });
}

// POST /api/groups
export const createGroup = async (req, res) => {
  try {
    const { name, description, memberIds, avatar } = req.body;
    const creatorId = req.user._id;

    if (!name?.trim()) return res.status(400).json({ message: "Group name required" });
    if (!memberIds || memberIds.length < 1) {
      return res.status(400).json({ message: "Add at least 1 member" });
    }

    let avatarUrl = "";
    if (avatar) {
      const up = await cloudinary.uploader.upload(avatar);
      avatarUrl = up.secure_url;
    }

    const allMemberIds = [...new Set([creatorId.toString(), ...memberIds])];

    const members = allMemberIds.map((uid) => ({
      userId: uid,
      role: uid === creatorId.toString() ? "admin" : "member",
    }));

    const group = await Group.create({
      name: name.trim(),
      description: description?.trim() || "",
      avatar: avatarUrl,
      createdBy: creatorId,
      members,
    });

    const populated = await group.populate("members.userId", "fullName profilePic email");

    // Notify all members
    emitToGroup(members, "groupCreated", populated, creatorId);

    res.status(201).json(populated);
  } catch (error) {
    console.error("createGroup:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/groups — my groups
export const getMyGroups = async (req, res) => {
  try {
    const myId = req.user._id;

    const groups = await Group.find({ "members.userId": myId }).populate(
      "members.userId",
      "fullName profilePic"
    );

    const results = await Promise.all(
      groups.map(async (g) => {
        const lastMessage = await Message.findOne({ groupId: g._id, deletedForEveryone: false })
          .sort({ createdAt: -1 })
          .populate("senderId", "fullName");

        const unreadCount = await Message.countDocuments({
          groupId: g._id,
          deletedForEveryone: false,
          deletedFor: { $ne: myId },
          "readBy.userId": { $ne: myId },
          senderId: { $ne: myId },
        });

        return { ...g.toObject(), lastMessage: lastMessage || null, unreadCount };
      })
    );

    results.sort((a, b) => {
      const aT = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : new Date(a.createdAt).getTime();
      const bT = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : new Date(b.createdAt).getTime();
      return bT - aT;
    });

    res.status(200).json(results);
  } catch (error) {
    console.error("getMyGroups:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/groups/:groupId
export const getGroupById = async (req, res) => {
  try {
    const { groupId } = req.params;
    const myId = req.user._id;

    const group = await Group.findById(groupId).populate("members.userId", "fullName profilePic email lastSeen");
    if (!group) return res.status(404).json({ message: "Group not found" });

    const isMember = group.members.some((m) => m.userId._id.toString() === myId.toString());
    if (!isMember) return res.status(403).json({ message: "Not a member" });

    res.status(200).json(group);
  } catch (error) {
    console.error("getGroupById:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/groups/:groupId — update name/description/avatar
export const updateGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { name, description, avatar } = req.body;
    const myId = req.user._id;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const me = group.members.find((m) => m.userId.toString() === myId.toString());
    if (!me || me.role !== "admin") return res.status(403).json({ message: "Admin only" });

    if (name) group.name = name.trim();
    if (description !== undefined) group.description = description.trim();
    if (avatar) {
      const up = await cloudinary.uploader.upload(avatar);
      group.avatar = up.secure_url;
    }

    await group.save();
    const updated = await group.populate("members.userId", "fullName profilePic email");

    emitToGroup(group.members, "groupUpdated", updated, null);

    res.status(200).json(updated);
  } catch (error) {
    console.error("updateGroup:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/groups/:groupId/members — add members
export const addGroupMembers = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userIds } = req.body;
    const myId = req.user._id;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const me = group.members.find((m) => m.userId.toString() === myId.toString());
    if (!me || me.role !== "admin") return res.status(403).json({ message: "Admin only" });

    userIds.forEach((uid) => {
      if (!group.members.some((m) => m.userId.toString() === uid)) {
        group.members.push({ userId: uid, role: "member" });
      }
    });

    await group.save();
    const updated = await group.populate("members.userId", "fullName profilePic email");

    emitToGroup(group.members, "groupUpdated", updated, null);

    res.status(200).json(updated);
  } catch (error) {
    console.error("addGroupMembers:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/groups/:groupId/members/:userId — remove a member
export const removeGroupMember = async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    const myId = req.user._id;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const me = group.members.find((m) => m.userId.toString() === myId.toString());
    const isAdmin = me?.role === "admin";
    const isSelf = myId.toString() === userId;

    if (!isAdmin && !isSelf) return res.status(403).json({ message: "Admin only" });

    group.members = group.members.filter((m) => m.userId.toString() !== userId);
    await group.save();

    const updated = await group.populate("members.userId", "fullName profilePic email");

    emitToGroup(group.members, "groupUpdated", updated, null);

    // Notify removed user
    const removedSid = getReceiverSocketId(userId);
    if (removedSid) io.to(removedSid).emit("removedFromGroup", { groupId });

    res.status(200).json(updated);
  } catch (error) {
    console.error("removeGroupMember:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/groups/:groupId/members/:userId/promote
export const promoteToAdmin = async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    const myId = req.user._id;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const me = group.members.find((m) => m.userId.toString() === myId.toString());
    if (!me || me.role !== "admin") return res.status(403).json({ message: "Admin only" });

    const target = group.members.find((m) => m.userId.toString() === userId);
    if (!target) return res.status(404).json({ message: "Member not found" });

    target.role = "admin";
    await group.save();

    const updated = await group.populate("members.userId", "fullName profilePic email");
    emitToGroup(group.members, "groupUpdated", updated, null);

    res.status(200).json(updated);
  } catch (error) {
    console.error("promoteToAdmin:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
