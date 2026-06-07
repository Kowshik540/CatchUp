import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace" },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "Untitled", maxlength: 200 },
    content: { type: String, default: "", maxlength: 100000 },
    // For personal notes, workspaceId is null
    isPersonal: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    tags: [{ type: String, maxlength: 50 }],
    coverEmoji: { type: String, default: "📝" },
  },
  { timestamps: true }
);

noteSchema.index({ authorId: 1, workspaceId: 1, updatedAt: -1 });

const Note = mongoose.model("Note", noteSchema);
export default Note;
