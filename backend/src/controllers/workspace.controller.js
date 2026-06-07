import crypto from "crypto";
import cloudinary from "../lib/cloudinary.js";
import { io, getReceiverSocketId } from "../lib/socket.js";
import Channel from "../models/Channel.js";
import ChannelMessage from "../models/ChannelMessage.js";
import Workspace from "../models/Workspace.js";
import logger from "../lib/logger.js";

// ── helpers ──────────────────────────────────────────────────────────────────

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 50);
}

function memberRole(workspace, userId) {
  return workspace.members.find((m) => m.userId.toString() === userId.toString())?.role;
}

function canManage(role) {
  return ["owner", "admin"].includes(role);
}

// ── Workspace CRUD ────────────────────────────────────────────────────────────

// POST /api/workspaces
export const createWorkspace = async (req, res) => {
  try {
    const { name, description, isPublic, avatar } = req.body;
    const userId = req.user._id;

    if (!name?.trim()) return res.status(400).json({ message: "Name required" });

    let baseSlug = slugify(name);
    let slug = baseSlug;
    let n = 1;
    while (await Workspace.exists({ slug })) { slug = `${baseSlug}-${n++}`; }

    let avatarUrl = "";
    if (avatar) {
      const up = await cloudinary.uploader.upload(avatar, { resource_type: "image" });
      avatarUrl = up.secure_url;
    }

    const inviteCode = crypto.randomBytes(6).toString("hex");

    const workspace = await Workspace.create({
      name: name.trim(),
      slug,
      description: description?.trim() || "",
      isPublic: isPublic !== false,
      avatar: avatarUrl,
      inviteCode,
      ownerId: userId,
      members: [{ userId, role: "owner" }],
    });

    // Create default channels
    const defaultChannels = [
      { name: "general", slug: "general", description: "General discussion", position: 0 },
      { name: "announcements", slug: "announcements", type: "announcement", description: "Important announcements", position: 1, announcementPostRole: "admin" },
      { name: "random", slug: "random", description: "Off-topic fun", position: 2 },
    ];

    const created = await Channel.insertMany(
      defaultChannels.map((c) => ({ ...c, workspaceId: workspace._id }))
    );

    workspace.settings.defaultChannelId = created[0]._id;
    await workspace.save();

    const populated = await workspace.populate("members.userId", "fullName profilePic email");

    logger.info("Workspace created", { workspaceId: workspace._id, userId });
    res.status(201).json({ workspace: populated, channels: created });
  } catch (error) {
    logger.error("createWorkspace", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/workspaces — my workspaces
export const getMyWorkspaces = async (req, res) => {
  try {
    const userId = req.user._id;
    const workspaces = await Workspace.find({ "members.userId": userId })
      .populate("members.userId", "fullName profilePic")
      .sort({ updatedAt: -1 });
    res.status(200).json(workspaces);
  } catch (error) {
    logger.error("getMyWorkspaces", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/workspaces/:workspaceId
export const getWorkspace = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const userId = req.user._id;

    const workspace = await Workspace.findById(workspaceId)
      .populate("members.userId", "fullName profilePic email lastSeen");

    if (!workspace) return res.status(404).json({ message: "Workspace not found" });

    const role = memberRole(workspace, userId);
    if (!role && !workspace.isPublic) {
      return res.status(403).json({ message: "Not a member of this workspace" });
    }

    res.status(200).json(workspace);
  } catch (error) {
    logger.error("getWorkspace", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/workspaces/:workspaceId
export const updateWorkspace = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const userId = req.user._id;
    const { name, description, isPublic, avatar, coverImage } = req.body;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Not found" });

    const role = memberRole(workspace, userId);
    if (!canManage(role)) return res.status(403).json({ message: "Admin only" });

    if (name) workspace.name = name.trim();
    if (description !== undefined) workspace.description = description.trim();
    if (isPublic !== undefined) workspace.isPublic = isPublic;
    if (avatar) {
      const up = await cloudinary.uploader.upload(avatar);
      workspace.avatar = up.secure_url;
    }
    if (coverImage) {
      const up = await cloudinary.uploader.upload(coverImage);
      workspace.coverImage = up.secure_url;
    }

    await workspace.save();
    const updated = await workspace.populate("members.userId", "fullName profilePic email");

    // Notify all members
    workspace.members.forEach(({ userId: mId }) => {
      const sid = getReceiverSocketId(mId.toString());
      if (sid) io.to(sid).emit("workspaceUpdated", updated);
    });

    res.status(200).json(updated);
  } catch (error) {
    logger.error("updateWorkspace", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/workspaces/join/:inviteCode
export const joinByInviteCode = async (req, res) => {
  try {
    const { inviteCode } = req.params;
    const userId = req.user._id;

    const workspace = await Workspace.findOne({ inviteCode });
    if (!workspace) return res.status(404).json({ message: "Invalid invite code" });

    const alreadyMember = workspace.members.some((m) => m.userId.toString() === userId.toString());
    if (alreadyMember) return res.status(400).json({ message: "Already a member" });

    workspace.members.push({ userId, role: "member" });
    await workspace.save();

    const populated = await workspace.populate("members.userId", "fullName profilePic email");

    // Notify existing members
    workspace.members.forEach(({ userId: mId }) => {
      if (mId.toString() === userId.toString()) return;
      const sid = getReceiverSocketId(mId.toString());
      if (sid) io.to(sid).emit("workspaceMemberJoined", { workspaceId: workspace._id, user: req.user });
    });

    logger.info("User joined workspace", { workspaceId: workspace._id, userId });
    res.status(200).json(populated);
  } catch (error) {
    logger.error("joinByInviteCode", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/workspaces/:workspaceId/regenerate-invite
export const regenerateInviteCode = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const userId = req.user._id;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Not found" });

    const role = memberRole(workspace, userId);
    if (!canManage(role)) return res.status(403).json({ message: "Admin only" });

    workspace.inviteCode = crypto.randomBytes(6).toString("hex");
    await workspace.save();

    res.status(200).json({ inviteCode: workspace.inviteCode });
  } catch (error) {
    logger.error("regenerateInviteCode", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/workspaces/:workspaceId/members/:userId/role
export const updateMemberRole = async (req, res) => {
  try {
    const { workspaceId, userId: targetId } = req.params;
    const { role } = req.body;
    const myId = req.user._id;

    const validRoles = ["admin", "moderator", "member"];
    if (!validRoles.includes(role)) return res.status(400).json({ message: "Invalid role" });

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Not found" });

    const myRole = memberRole(workspace, myId);
    if (myRole !== "owner") return res.status(403).json({ message: "Owner only" });

    const target = workspace.members.find((m) => m.userId.toString() === targetId);
    if (!target) return res.status(404).json({ message: "Member not found" });
    if (target.role === "owner") return res.status(400).json({ message: "Cannot change owner role" });

    target.role = role;
    await workspace.save();

    res.status(200).json({ message: "Role updated" });
  } catch (error) {
    logger.error("updateMemberRole", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/workspaces/:workspaceId/members/:userId — kick or leave
export const removeMember = async (req, res) => {
  try {
    const { workspaceId, userId: targetId } = req.params;
    const myId = req.user._id;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Not found" });

    const myRole = memberRole(workspace, myId);
    const isSelf = myId.toString() === targetId;

    if (!isSelf && !canManage(myRole)) return res.status(403).json({ message: "Admin only" });

    workspace.members = workspace.members.filter((m) => m.userId.toString() !== targetId);
    await workspace.save();

    const sid = getReceiverSocketId(targetId);
    if (sid) io.to(sid).emit("removedFromWorkspace", { workspaceId });

    res.status(200).json({ message: "Removed" });
  } catch (error) {
    logger.error("removeMember", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// ── Channel CRUD ──────────────────────────────────────────────────────────────

// GET /api/workspaces/:workspaceId/channels
export const getChannels = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const userId = req.user._id;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Workspace not found" });

    const role = memberRole(workspace, userId);
    if (!role && !workspace.isPublic) return res.status(403).json({ message: "Not a member" });

    const channels = await Channel.find({ workspaceId }).sort({ position: 1, createdAt: 1 });

    // Filter private channels the user can't see
    const visible = channels.filter(
      (c) => !c.isPrivate || canManage(role) || c.allowedMembers.some((id) => id.toString() === userId.toString())
    );

    res.status(200).json(visible);
  } catch (error) {
    logger.error("getChannels", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/workspaces/:workspaceId/channels
export const createChannel = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const { name, description, type, isPrivate } = req.body;
    const userId = req.user._id;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Not found" });

    const role = memberRole(workspace, userId);
    if (!canManage(role)) return res.status(403).json({ message: "Admin only" });

    if (!name?.trim()) return res.status(400).json({ message: "Name required" });

    let slug = slugify(name);
    const count = await Channel.countDocuments({ workspaceId, slug });
    if (count > 0) slug = `${slug}-${count}`;

    const maxPos = await Channel.find({ workspaceId }).sort({ position: -1 }).limit(1);
    const position = maxPos[0] ? maxPos[0].position + 1 : 0;

    const channel = await Channel.create({
      workspaceId,
      name: name.trim(),
      slug,
      description: description?.trim() || "",
      type: type || "text",
      isPrivate: !!isPrivate,
      position,
    });

    // Notify workspace members
    workspace.members.forEach(({ userId: mId }) => {
      const sid = getReceiverSocketId(mId.toString());
      if (sid) io.to(sid).emit("channelCreated", { workspaceId, channel });
    });

    res.status(201).json(channel);
  } catch (error) {
    logger.error("createChannel", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/workspaces/:workspaceId/channels/:channelId
export const updateChannel = async (req, res) => {
  try {
    const { workspaceId, channelId } = req.params;
    const { name, description, isPrivate } = req.body;
    const userId = req.user._id;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Workspace not found" });

    const role = memberRole(workspace, userId);
    if (!canManage(role)) return res.status(403).json({ message: "Admin only" });

    const channel = await Channel.findOne({ _id: channelId, workspaceId });
    if (!channel) return res.status(404).json({ message: "Channel not found" });

    if (name) channel.name = name.trim();
    if (description !== undefined) channel.description = description.trim();
    if (isPrivate !== undefined) channel.isPrivate = isPrivate;
    await channel.save();

    workspace.members.forEach(({ userId: mId }) => {
      const sid = getReceiverSocketId(mId.toString());
      if (sid) io.to(sid).emit("channelUpdated", { workspaceId, channel });
    });

    res.status(200).json(channel);
  } catch (error) {
    logger.error("updateChannel", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/workspaces/:workspaceId/channels/:channelId
export const deleteChannel = async (req, res) => {
  try {
    const { workspaceId, channelId } = req.params;
    const userId = req.user._id;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Not found" });

    const role = memberRole(workspace, userId);
    if (!canManage(role)) return res.status(403).json({ message: "Admin only" });

    await Channel.deleteOne({ _id: channelId, workspaceId });
    await ChannelMessage.deleteMany({ channelId });

    workspace.members.forEach(({ userId: mId }) => {
      const sid = getReceiverSocketId(mId.toString());
      if (sid) io.to(sid).emit("channelDeleted", { workspaceId, channelId });
    });

    res.status(200).json({ message: "Channel deleted" });
  } catch (error) {
    logger.error("deleteChannel", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// ── Channel Messages ──────────────────────────────────────────────────────────

// GET /api/workspaces/:workspaceId/channels/:channelId/messages?before=&limit=
export const getChannelMessages = async (req, res) => {
  try {
    const { channelId } = req.params;
    const { before, limit = 50, threadId } = req.query;
    const userId = req.user._id;

    const filter = {
      channelId,
      deletedForEveryone: false,
      threadId: threadId ? threadId : null,
    };
    if (before) filter.createdAt = { $lt: new Date(before) };

    const messages = await ChannelMessage.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate("senderId", "fullName profilePic")
      .populate("replyTo", "senderId text image");

    res.status(200).json(messages.reverse());
  } catch (error) {
    logger.error("getChannelMessages", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/workspaces/:workspaceId/channels/:channelId/messages
export const sendChannelMessage = async (req, res) => {
  try {
    const { workspaceId, channelId } = req.params;
    const { text, image, document: docData, audio, audioDuration, replyTo, threadId, isForwarded } = req.body;
    const senderId = req.user._id;

    if (!text && !image && !docData && !audio) {
      return res.status(400).json({ message: "Content required" });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Workspace not found" });

    const role = memberRole(workspace, senderId);
    if (!role) return res.status(403).json({ message: "Not a member" });

    const channel = await Channel.findOne({ _id: channelId, workspaceId });
    if (!channel) return res.status(404).json({ message: "Channel not found" });

    // Announcement channels: only certain roles can post
    if (channel.type === "announcement") {
      const allowedRoles = ["owner", "admin", "moderator"];
      const announcementRoles = allowedRoles.slice(0, allowedRoles.indexOf(channel.announcementPostRole) + 1);
      if (!announcementRoles.includes(role)) {
        return res.status(403).json({ message: "Only admins can post in announcement channels" });
      }
    }

    let imageUrl, documentData;
    if (image) {
      const up = await cloudinary.uploader.upload(image, { resource_type: "image" });
      imageUrl = up.secure_url;
    }
    if (docData?.base64) {
      const safeName = docData.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const up = await cloudinary.uploader.upload(docData.base64, {
        resource_type: "raw",
        public_id: `workspace-docs/${Date.now()}_${safeName}`,
        flags: "attachment",
      });
      documentData = { url: up.secure_url, name: docData.name, size: docData.size, mimeType: docData.mimeType };
    }

    const msg = await ChannelMessage.create({
      channelId,
      workspaceId,
      senderId,
      text: text || undefined,
      image: imageUrl,
      document: documentData,
      audio: audio || undefined,
      audioDuration: audioDuration || undefined,
      replyTo: replyTo || undefined,
      threadId: threadId || null,
      isForwarded: !!isForwarded,
    });

    // If this is a thread reply, increment parent's replyCount
    if (threadId) {
      await ChannelMessage.findByIdAndUpdate(threadId, { $inc: { replyCount: 1 } });
    }

    const populated = await msg.populate([
      { path: "senderId", select: "fullName profilePic" },
      { path: "replyTo", select: "senderId text image" },
    ]);

    // Emit to all workspace members
    workspace.members.forEach(({ userId: mId }) => {
      if (mId.toString() === senderId.toString()) return;
      const sid = getReceiverSocketId(mId.toString());
      if (sid) {
        io.to(sid).emit("newChannelMessage", {
          workspaceId,
          channelId,
          threadId: threadId || null,
          message: populated,
        });
      }
    });

    res.status(201).json(populated);
  } catch (error) {
    logger.error("sendChannelMessage", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/workspaces/:workspaceId/channels/:channelId/messages/:messageId/react
export const reactToChannelMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const myId = req.user._id;

    const msg = await ChannelMessage.findById(messageId);
    if (!msg) return res.status(404).json({ message: "Not found" });

    const existing = msg.reactions.find((r) => r.userId.toString() === myId.toString());
    if (existing) {
      if (existing.emoji === emoji) {
        msg.reactions = msg.reactions.filter((r) => r.userId.toString() !== myId.toString());
      } else {
        existing.emoji = emoji;
      }
    } else {
      msg.reactions.push({ userId: myId, emoji });
    }

    await msg.save();

    // Emit to workspace
    const workspace = await Workspace.findById(msg.workspaceId);
    if (workspace) {
      workspace.members.forEach(({ userId: mId }) => {
        const sid = getReceiverSocketId(mId.toString());
        if (sid) io.to(sid).emit("channelMessageReaction", {
          workspaceId: msg.workspaceId,
          channelId: msg.channelId,
          messageId: msg._id,
          reactions: msg.reactions,
        });
      });
    }

    res.status(200).json(msg.reactions);
  } catch (error) {
    logger.error("reactToChannelMessage", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/workspaces/:workspaceId/channels/:channelId/messages/:messageId
export const deleteChannelMessage = async (req, res) => {
  try {
    const { workspaceId, messageId } = req.params;
    const { deleteForEveryone } = req.body;
    const myId = req.user._id;

    const msg = await ChannelMessage.findById(messageId);
    if (!msg) return res.status(404).json({ message: "Not found" });

    const workspace = await Workspace.findById(workspaceId);
    const role = workspace ? memberRole(workspace, myId) : null;
    const isSender = msg.senderId.toString() === myId.toString();
    const canDelete = isSender || canManage(role);

    if (!canDelete) return res.status(403).json({ message: "Cannot delete this message" });

    if (deleteForEveryone || canManage(role)) {
      msg.deletedForEveryone = true;
      await msg.save();

      if (workspace) {
        workspace.members.forEach(({ userId: mId }) => {
          const sid = getReceiverSocketId(mId.toString());
          if (sid) io.to(sid).emit("channelMessageDeleted", { workspaceId, channelId: msg.channelId, messageId: msg._id });
        });
      }
    }

    res.status(200).json({ message: "Deleted" });
  } catch (error) {
    logger.error("deleteChannelMessage", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/workspaces/:workspaceId/channels/:channelId/messages/:messageId/thread
export const getThreadMessages = async (req, res) => {
  try {
    const { channelId, messageId } = req.params;

    const parent = await ChannelMessage.findById(messageId)
      .populate("senderId", "fullName profilePic");
    if (!parent) return res.status(404).json({ message: "Not found" });

    const replies = await ChannelMessage.find({
      channelId,
      threadId: messageId,
      deletedForEveryone: false,
    })
      .sort({ createdAt: 1 })
      .populate("senderId", "fullName profilePic");

    res.status(200).json({ parent, replies });
  } catch (error) {
    logger.error("getThreadMessages", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/workspaces/:workspaceId/analytics
export const getWorkspaceAnalytics = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const userId = req.user._id;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Not found" });

    const role = memberRole(workspace, userId);
    if (!canManage(role)) return res.status(403).json({ message: "Admin only" });

    const [totalMessages, totalFiles, channels] = await Promise.all([
      ChannelMessage.countDocuments({ workspaceId, deletedForEveryone: false }),
      ChannelMessage.countDocuments({ workspaceId, document: { $ne: null } }),
      Channel.countDocuments({ workspaceId }),
    ]);

    // Messages per day for last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const messagesPerDay = await ChannelMessage.aggregate([
      { $match: { workspaceId: workspace._id, createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top active members
    const topMembers = await ChannelMessage.aggregate([
      { $match: { workspaceId: workspace._id } },
      { $group: { _id: "$senderId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
      { $unwind: "$user" },
      { $project: { "user.fullName": 1, "user.profilePic": 1, count: 1 } },
    ]);

    res.status(200).json({
      totalMembers: workspace.members.length,
      totalMessages,
      totalFiles,
      totalChannels: channels,
      messagesPerDay,
      topMembers,
    });
  } catch (error) {
    logger.error("getWorkspaceAnalytics", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};
