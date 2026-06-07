import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: {
      type: String,
      enum: ["owner", "admin", "moderator", "member"],
      default: "member",
    },
    joinedAt: { type: Date, default: Date.now },
    nickname: { type: String, default: "" },
    _id: false,
  }
);

const workspaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "", maxlength: 500 },
    avatar: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    isPublic: { type: Boolean, default: true },
    inviteCode: { type: String, unique: true, sparse: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [memberSchema],
    // Settings
    settings: {
      allowMemberInvites: { type: Boolean, default: true },
      defaultChannelId: { type: mongoose.Schema.Types.ObjectId, ref: "Channel" },
    },
  },
  { timestamps: true }
);

workspaceSchema.index({ slug: 1 });
workspaceSchema.index({ "members.userId": 1 });

const Workspace = mongoose.model("Workspace", workspaceSchema);
export default Workspace;
