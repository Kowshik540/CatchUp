import Note from "../models/Note.js";
import logger from "../lib/logger.js";

// GET /api/notes?workspaceId= (or personal if no workspaceId)
export const getNotes = async (req, res) => {
  try {
    const userId = req.user._id;
    const { workspaceId } = req.query;

    const filter = { authorId: userId };
    if (workspaceId) {
      filter.workspaceId = workspaceId;
    } else {
      filter.isPersonal = true;
    }

    const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });
    res.status(200).json(notes);
  } catch (error) {
    logger.error("getNotes", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/notes
export const createNote = async (req, res) => {
  try {
    const { title, content, workspaceId, coverEmoji, tags } = req.body;
    const userId = req.user._id;

    const note = await Note.create({
      title: title || "Untitled",
      content: content || "",
      authorId: userId,
      workspaceId: workspaceId || undefined,
      isPersonal: !workspaceId,
      coverEmoji: coverEmoji || "📝",
      tags: tags || [],
    });

    res.status(201).json(note);
  } catch (error) {
    logger.error("createNote", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/notes/:noteId
export const updateNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const userId = req.user._id;
    const { title, content, coverEmoji, tags, isPinned } = req.body;

    const note = await Note.findOne({ _id: noteId, authorId: userId });
    if (!note) return res.status(404).json({ message: "Note not found" });

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (coverEmoji !== undefined) note.coverEmoji = coverEmoji;
    if (tags !== undefined) note.tags = tags;
    if (isPinned !== undefined) note.isPinned = isPinned;

    await note.save();
    res.status(200).json(note);
  } catch (error) {
    logger.error("updateNote", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/notes/:noteId
export const deleteNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const userId = req.user._id;

    const note = await Note.findOneAndDelete({ _id: noteId, authorId: userId });
    if (!note) return res.status(404).json({ message: "Not found" });

    res.status(200).json({ message: "Deleted" });
  } catch (error) {
    logger.error("deleteNote", { error: error.message });
    res.status(500).json({ error: "Internal server error" });
  }
};
