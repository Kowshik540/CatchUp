import mongoose from "mongoose";

const channelSchema = new mongoose.Schema(
  {
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, default: "", maxlength: 500 },
    type: {
      type: String,
      enum: ["text", "announcement", "voice"],
      default: "text",
    },
    isPrivate: { type: Boolean, default: false },
    // Members who can access private channels
    allowedMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // Pinned messages
    pinnedMessages: [{ type: mongoose.Schema.Types.ObjectId, ref: "ChannelMessage" }],
    // Who can post in announcement channels
    announcementPostRole: {
      type: String,
      enum: ["owner", "admin", "moderator", "member"],
      default: "admin",
    },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
);

channelSchema.index({ workspaceId: 1, slug: 1 }, { unique: true });
channelSchema.index({ workspaceId: 1, position: 1 });

const Channel = mongoose.model("Channel", channelSchema);
export default Channel;
