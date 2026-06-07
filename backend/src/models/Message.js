import mongoose from "mongoose";

const reactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    emoji: { type: String, required: true },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // null for group
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },

    // Content types
    text: { type: String, trim: true, maxlength: 4000 },
    image: { type: String },
    // Document: { url, name, size, mimeType }
    document: {
      url: String,
      name: String,
      size: Number,
      mimeType: String,
    },
    // Voice note
    audio: { type: String },
    audioDuration: { type: Number }, // seconds

    // Reply-to
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },

    // Edited
    isEdited: { type: Boolean, default: false },
    editedAt: { type: Date, default: null },

    // Reactions: array of { userId, emoji }
    reactions: [reactionSchema],

    // Starred by these users
    starredBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // Forwarded
    isForwarded: { type: Boolean, default: false },

    // Read receipts (1-on-1)
    deliveredAt: { type: Date, default: null },
    readAt: { type: Date, default: null },

    // Group read receipts: array of { userId, readAt }
    readBy: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        readAt: { type: Date },
        _id: false,
      },
    ],

    // Soft delete
    deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    deletedForEveryone: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 });
messageSchema.index({ groupId: 1, createdAt: -1 });

const Message = mongoose.model("Message", messageSchema);
export default Message;
