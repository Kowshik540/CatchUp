import mongoose from "mongoose";

const reactionSchema = new mongoose.Schema(
  { userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, emoji: String },
  { _id: false }
);

const channelMessageSchema = new mongoose.Schema(
  {
    channelId: { type: mongoose.Schema.Types.ObjectId, ref: "Channel", required: true },
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Content
    text: { type: String, trim: true, maxlength: 4000 },
    image: { type: String },
    document: { url: String, name: String, size: Number, mimeType: String },
    audio: { type: String },
    audioDuration: { type: Number },

    // Thread: null = root message, set = reply in thread
    threadId: { type: mongoose.Schema.Types.ObjectId, ref: "ChannelMessage", default: null },
    replyCount: { type: Number, default: 0 },

    // Reply-to (direct quote)
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "ChannelMessage", default: null },

    // Features
    reactions: [reactionSchema],
    isPinned: { type: Boolean, default: false },
    isEdited: { type: Boolean, default: false },
    editedAt: { type: Date, default: null },
    isForwarded: { type: Boolean, default: false },

    // Soft delete
    deletedForEveryone: { type: Boolean, default: false },
  },
  { timestamps: true }
);

channelMessageSchema.index({ channelId: 1, createdAt: -1 });
channelMessageSchema.index({ channelId: 1, threadId: 1, createdAt: 1 });

const ChannelMessage = mongoose.model("ChannelMessage", channelMessageSchema);
export default ChannelMessage;
