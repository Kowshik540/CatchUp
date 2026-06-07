import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import Contact from "../models/Contact.js";
import Group from "../models/Group.js";
import Message from "../models/Message.js";
import User from "../models/User.js";

// ── Helpers ──────────────────────────────────────────────────────────────────

async function areContacts(userAId, userBId) {
  const contact = await Contact.findOne({
    $or: [
      { senderId: userAId, receiverId: userBId },
      { senderId: userBId, receiverId: userAId },
    ],
    status: "accepted",
  });
  return !!contact;
}

/**
 * Upload a document to Cloudinary.
 * Uses resource_type "raw" so any file type is accepted.
 * The returned URL lets the browser open/download the file natively.
 */
async function uploadDocument(docData) {
  // Sanitise the filename for use as a Cloudinary public_id
  const safeName = docData.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const up = await cloudinary.uploader.upload(docData.base64, {
    resource_type: "raw",
    public_id: `docs/${Date.now()}_${safeName}`,
    // "attachment" flag makes Cloudinary serve the file with
    // Content-Disposition: attachment so browsers download it properly
    flags: "attachment",
  });
  return {
    url: up.secure_url,
    name: docData.name,
    size: docData.size,
    mimeType: docData.mimeType,
  };
}

function emitToGroup(groupMembers, event, data, excludeUserId) {
  groupMembers.forEach(({ userId }) => {
    if (userId.toString() === excludeUserId?.toString()) return;
    const sid = getReceiverSocketId(userId.toString());
    if (sid) io.to(sid).emit(event, data);
  });
}

// ── 1-on-1 Messages ──────────────────────────────────────────────────────────

// GET /api/messages/:id
export const getMessagesByUserId = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: contactId } = req.params;

    if (!(await areContacts(myId, contactId))) {
      return res.status(403).json({ message: "You are not contacts with this user" });
    }

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: contactId },
        { senderId: contactId, receiverId: myId },
      ],
      deletedForEveryone: false,
      deletedFor: { $ne: myId },
    })
      .sort({ createdAt: 1 })
      .populate("replyTo", "senderId text image document audio");

    // Mark unread received messages as read
    const unreadIds = messages
      .filter((m) => m.receiverId?.toString() === myId.toString() && !m.readAt)
      .map((m) => m._id);

    if (unreadIds.length > 0) {
      await Message.updateMany({ _id: { $in: unreadIds } }, { $set: { readAt: new Date() } });

      const senderSocketId = getReceiverSocketId(contactId);
      if (senderSocketId) {
        io.to(senderSocketId).emit("messagesRead", {
          by: myId,
          messageIds: unreadIds.map((id) => id.toString()),
        });
      }

      messages.forEach((m) => {
        if (unreadIds.some((id) => id.equals(m._id))) m.readAt = new Date();
      });
    }

    res.status(200).json(messages);
  } catch (error) {
    console.error("getMessagesByUserId:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/messages/:id
export const sendMessage = async (req, res) => {
  try {
    const { text, image, document: docData, audio, audioDuration, replyTo, isForwarded } =
      req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    if (!text && !image && !docData && !audio) {
      return res.status(400).json({ message: "Message content required." });
    }
    if (senderId.equals(receiverId)) {
      return res.status(400).json({ message: "Cannot send messages to yourself." });
    }
    if (!(await areContacts(senderId, receiverId))) {
      return res.status(403).json({ message: "You can only message your contacts" });
    }

    // Check if sender is blocked
    const receiver = await User.findById(receiverId).select("blockedUsers");
    if (receiver?.blockedUsers?.some((id) => id.equals(senderId))) {
      return res.status(403).json({ message: "You cannot send messages to this user" });
    }

    let imageUrl, documentData;
    if (image) {
      const up = await cloudinary.uploader.upload(image, { resource_type: "image" });
      imageUrl = up.secure_url;
    }
    if (docData?.base64) {
      documentData = await uploadDocument(docData);
    }

    const receiverSocketId = getReceiverSocketId(receiverId);
    const deliveredAt = receiverSocketId ? new Date() : null;

    const newMessage = await Message.create({
      senderId,
      receiverId,
      text: text || undefined,
      image: imageUrl,
      document: documentData,
      audio: audio || undefined,
      audioDuration: audioDuration || undefined,
      replyTo: replyTo || undefined,
      isForwarded: !!isForwarded,
      deliveredAt,
    });

    const populated = await newMessage.populate("replyTo", "senderId text image document audio");

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", populated);
    }

    res.status(201).json(populated);
  } catch (error) {
    console.error("sendMessage:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/messages/:messageId/edit
export const editMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const { messageId } = req.params;
    const myId = req.user._id;

    if (!text?.trim()) return res.status(400).json({ message: "Text required" });

    const msg = await Message.findById(messageId);
    if (!msg) return res.status(404).json({ message: "Message not found" });
    if (msg.senderId.toString() !== myId.toString()) {
      return res.status(403).json({ message: "Not your message" });
    }
    if (!msg.text) return res.status(400).json({ message: "Cannot edit non-text messages" });

    msg.text = text.trim();
    msg.isEdited = true;
    msg.editedAt = new Date();
    await msg.save();

    const targetId = msg.receiverId || msg.groupId;
    if (msg.receiverId) {
      const sid = getReceiverSocketId(msg.receiverId.toString());
      if (sid) io.to(sid).emit("messageEdited", { messageId: msg._id, text: msg.text, editedAt: msg.editedAt });
    } else if (msg.groupId) {
      const group = await Group.findById(msg.groupId);
      if (group) emitToGroup(group.members, "messageEdited", { messageId: msg._id, text: msg.text, editedAt: msg.editedAt }, myId);
    }

    res.status(200).json(msg);
  } catch (error) {
    console.error("editMessage:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/messages/:messageId
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const myId = req.user._id;
    const { deleteForEveryone } = req.body;

    const msg = await Message.findById(messageId);
    if (!msg) return res.status(404).json({ message: "Message not found" });

    const isSender = msg.senderId.toString() === myId.toString();

    if (deleteForEveryone) {
      if (!isSender) return res.status(403).json({ message: "Only sender can delete for everyone" });
      msg.deletedForEveryone = true;
      await msg.save();

      if (msg.receiverId) {
        const sid = getReceiverSocketId(msg.receiverId.toString());
        if (sid) io.to(sid).emit("messageDeleted", { messageId: msg._id, deletedForEveryone: true });
      } else if (msg.groupId) {
        const group = await Group.findById(msg.groupId);
        if (group) emitToGroup(group.members, "messageDeleted", { messageId: msg._id, deletedForEveryone: true }, myId);
      }
    } else {
      if (!msg.deletedFor.includes(myId)) {
        msg.deletedFor.push(myId);
        await msg.save();
      }
    }

    res.status(200).json({ message: "Deleted" });
  } catch (error) {
    console.error("deleteMessage:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/messages/:messageId/react
export const reactToMessage = async (req, res) => {
  try {
    const { emoji } = req.body;
    const { messageId } = req.params;
    const myId = req.user._id;

    if (!emoji) return res.status(400).json({ message: "Emoji required" });

    const msg = await Message.findById(messageId);
    if (!msg) return res.status(404).json({ message: "Message not found" });

    const existing = msg.reactions.find((r) => r.userId.toString() === myId.toString());

    if (existing) {
      if (existing.emoji === emoji) {
        // Toggle off
        msg.reactions = msg.reactions.filter((r) => r.userId.toString() !== myId.toString());
      } else {
        existing.emoji = emoji;
      }
    } else {
      msg.reactions.push({ userId: myId, emoji });
    }

    await msg.save();

    const eventData = { messageId: msg._id, reactions: msg.reactions };

    if (msg.receiverId) {
      const sid = getReceiverSocketId(msg.senderId.toString());
      if (sid) io.to(sid).emit("messageReaction", eventData);
      const sid2 = getReceiverSocketId(msg.receiverId.toString());
      if (sid2) io.to(sid2).emit("messageReaction", eventData);
    } else if (msg.groupId) {
      const group = await Group.findById(msg.groupId);
      if (group) emitToGroup(group.members, "messageReaction", eventData, null);
    }

    res.status(200).json(msg.reactions);
  } catch (error) {
    console.error("reactToMessage:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/messages/:messageId/star
export const starMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const myId = req.user._id;

    const msg = await Message.findById(messageId);
    if (!msg) return res.status(404).json({ message: "Message not found" });

    const idx = msg.starredBy.findIndex((id) => id.toString() === myId.toString());
    if (idx > -1) {
      msg.starredBy.splice(idx, 1);
    } else {
      msg.starredBy.push(myId);
    }
    await msg.save();

    res.status(200).json({ starred: msg.starredBy.includes(myId) });
  } catch (error) {
    console.error("starMessage:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/messages/starred
export const getStarredMessages = async (req, res) => {
  try {
    const myId = req.user._id;
    const msgs = await Message.find({
      starredBy: myId,
      deletedForEveryone: false,
      deletedFor: { $ne: myId },
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("senderId", "fullName profilePic")
      .populate("replyTo", "text senderId");

    res.status(200).json(msgs);
  } catch (error) {
    console.error("getStarredMessages:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/messages/search?q=...&contactId=...
export const searchMessages = async (req, res) => {
  try {
    const { q, contactId } = req.query;
    const myId = req.user._id;

    if (!q || q.trim().length < 1) return res.status(400).json({ message: "Query required" });

    const filter = {
      text: { $regex: q.trim(), $options: "i" },
      deletedForEveryone: false,
      deletedFor: { $ne: myId },
    };

    if (contactId) {
      filter.$or = [
        { senderId: myId, receiverId: contactId },
        { senderId: contactId, receiverId: myId },
      ];
    } else {
      filter.$or = [{ senderId: myId }, { receiverId: myId }];
    }

    const msgs = await Message.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("senderId", "fullName profilePic");

    res.status(200).json(msgs);
  } catch (error) {
    console.error("searchMessages:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/messages/chats
export const getChatPartners = async (req, res) => {
  try {
    const myId = req.user._id;

    const contacts = await Contact.find({
      $or: [{ senderId: myId }, { receiverId: myId }],
      status: "accepted",
    })
      .populate("senderId", "fullName email profilePic lastSeen about")
      .populate("receiverId", "fullName email profilePic lastSeen about");

    const contactUsers = contacts.map((c) =>
      c.senderId._id.toString() === myId.toString() ? c.receiverId : c.senderId
    );

    // Filter out users who blocked me
    const visibleContacts = contactUsers.filter(
      (u) => !u.blockedUsers?.some?.((id) => id.toString() === myId.toString())
    );

    const results = await Promise.all(
      visibleContacts.map(async (user) => {
        const lastMessage = await Message.findOne({
          $or: [
            { senderId: myId, receiverId: user._id },
            { senderId: user._id, receiverId: myId },
          ],
          deletedForEveryone: false,
          deletedFor: { $ne: myId },
        })
          .sort({ createdAt: -1 })
          .limit(1);

        const unreadCount = await Message.countDocuments({
          senderId: user._id,
          receiverId: myId,
          readAt: null,
          deletedForEveryone: false,
          deletedFor: { $ne: myId },
        });

        return { ...user.toObject(), lastMessage: lastMessage || null, unreadCount };
      })
    );

    results.sort((a, b) => {
      const aT = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const bT = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return bT - aT;
    });

    res.status(200).json(results);
  } catch (error) {
    console.error("getChatPartners:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Mark delivered on reconnect
export const markMessagesDelivered = async (userId) => {
  try {
    const result = await Message.updateMany(
      { receiverId: userId, deliveredAt: null },
      { $set: { deliveredAt: new Date() } }
    );

    if (result.modifiedCount > 0) {
      const senders = await Message.find(
        { receiverId: userId, deliveredAt: { $ne: null }, readAt: null },
        "senderId"
      ).distinct("senderId");

      senders.forEach((senderId) => {
        const sid = getReceiverSocketId(senderId.toString());
        if (sid) io.to(sid).emit("messagesDelivered", { to: userId });
      });
    }
  } catch (error) {
    console.error("markMessagesDelivered:", error);
  }
};

// ── Group Messages ────────────────────────────────────────────────────────────

// GET /api/messages/group/:groupId
export const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    const myId = req.user._id;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const isMember = group.members.some((m) => m.userId.toString() === myId.toString());
    if (!isMember) return res.status(403).json({ message: "Not a member of this group" });

    const messages = await Message.find({
      groupId,
      deletedForEveryone: false,
      deletedFor: { $ne: myId },
    })
      .sort({ createdAt: 1 })
      .populate("senderId", "fullName profilePic")
      .populate("replyTo", "senderId text image document audio");

    // Mark as read for this user
    const unreadIds = messages
      .filter((m) => !m.readBy?.some((r) => r.userId.toString() === myId.toString()))
      .filter((m) => m.senderId._id.toString() !== myId.toString())
      .map((m) => m._id);

    if (unreadIds.length > 0) {
      await Message.updateMany(
        { _id: { $in: unreadIds } },
        { $addToSet: { readBy: { userId: myId, readAt: new Date() } } }
      );
    }

    res.status(200).json(messages);
  } catch (error) {
    console.error("getGroupMessages:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/messages/group/:groupId
export const sendGroupMessage = async (req, res) => {
  try {
    const { text, image, document: docData, audio, audioDuration, replyTo, isForwarded } = req.body;
    const { groupId } = req.params;
    const senderId = req.user._id;

    if (!text && !image && !docData && !audio) {
      return res.status(400).json({ message: "Message content required." });
    }

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    const isMember = group.members.some((m) => m.userId.toString() === senderId.toString());
    if (!isMember) return res.status(403).json({ message: "Not a member of this group" });

    let imageUrl, documentData;
    if (image) {
      const up = await cloudinary.uploader.upload(image, { resource_type: "image" });
      imageUrl = up.secure_url;
    }
    if (docData?.base64) {
      documentData = await uploadDocument(docData);
    }

    const newMessage = await Message.create({
      senderId,
      groupId,
      text: text || undefined,
      image: imageUrl,
      document: documentData,
      audio: audio || undefined,
      audioDuration: audioDuration || undefined,
      replyTo: replyTo || undefined,
      isForwarded: !!isForwarded,
      readBy: [{ userId: senderId, readAt: new Date() }],
    });

    const populated = await newMessage.populate([
      { path: "senderId", select: "fullName profilePic" },
      { path: "replyTo", select: "senderId text image document audio" },
    ]);

    emitToGroup(group.members, "newGroupMessage", { groupId, message: populated }, senderId);

    res.status(201).json(populated);
  } catch (error) {
    console.error("sendGroupMessage:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
