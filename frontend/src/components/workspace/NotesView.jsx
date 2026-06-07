import { useEffect, useState, useRef, useCallback } from "react";
import {
  ArrowLeftIcon, PlusIcon, TrashIcon, PinIcon,
  SaveIcon, StickyNoteIcon, LoaderIcon,
} from "lucide-react";
import { useNoteStore } from "../../store/useNoteStore";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const EMOJIS = ["📝","💡","🎯","📌","🔥","✅","📋","🧠","⭐","🚀","💬","🎨"];

export default function NotesView({ onBack }) {
  const { notes, activeNote, isLoading, isSaving, getNotes, createNote, updateNote, deleteNote, setActiveNote } = useNoteStore();
  const { activeWorkspace } = useWorkspaceStore();

  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [viewMode, setViewMode] = useState("edit"); // "edit" | "preview"
  const saveTimerRef = useRef(null);

  useEffect(() => {
    getNotes(activeWorkspace?._id || null);
  }, [activeWorkspace?._id]);

  useEffect(() => {
    if (activeNote) {
      setContent(activeNote.content || "");
      setTitle(activeNote.title || "");
    }
  }, [activeNote?._id]);

  // Auto-save with debounce
  const triggerSave = useCallback((noteId, data) => {
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      updateNote(noteId, data);
    }, 800);
  }, []);

  const handleContentChange = (v) => {
    setContent(v);
    if (activeNote) triggerSave(activeNote._id, { content: v, title });
  };

  const handleTitleChange = (v) => {
    setTitle(v);
    if (activeNote) triggerSave(activeNote._id, { title: v, content });
  };

  const handleCreate = async () => {
    const note = await createNote({
      workspaceId: activeWorkspace?._id || undefined,
      isPersonal: !activeWorkspace,
    });
    if (note) { setContent(""); setTitle(""); }
  };

  return (
    <div className="flex h-full">
      {/* ── Notes list ──────────────────────────────────────────────── */}
      <div className="w-60 border-r border-base-300/40 flex flex-col h-full bg-base-200/30 flex-shrink-0">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-base-300/40 flex-shrink-0">
          <div className="flex items-center gap-2">
            <button onClick={onBack} className="md:hidden btn-ghost-sm -ml-1"><ArrowLeftIcon className="w-4 h-4" /></button>
            <StickyNoteIcon className="w-4 h-4 text-primary" />
            <span className="text-base-content font-semibold text-sm">Notes</span>
          </div>
          <button onClick={handleCreate} className="btn-ghost-sm text-primary hover:bg-primary/10">
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Notes list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {isLoading ? (
            <div className="flex justify-center py-6"><LoaderIcon className="w-5 h-5 animate-spin text-primary" /></div>
          ) : notes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-base-content/40 text-xs mb-3">No notes yet</p>
              <button onClick={handleCreate} className="text-primary text-xs hover:underline">Create one →</button>
            </div>
          ) : (
            notes.map((note) => (
              <button
                key={note._id}
                onClick={() => setActiveNote(note)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-all group ${
                  activeNote?._id === note._id
                    ? "bg-primary/15 border border-primary/20"
                    : "hover:bg-base-300/40"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base flex-shrink-0">{note.coverEmoji || "📝"}</span>
                  <span className="text-base-content text-xs font-medium truncate flex-1">
                    {note.title || "Untitled"}
                  </span>
                  {note.isPinned && <PinIcon className="w-3 h-3 text-primary flex-shrink-0" />}
                </div>
                <p className="text-base-content/40 text-[10px] mt-0.5 truncate">
                  {note.content?.slice(0, 40) || "Empty"}
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* ── Note editor ─────────────────────────────────────────────── */}
      {activeNote ? (
        <div className="flex-1 flex flex-col h-full min-w-0">
          {/* Toolbar */}
          <div className="flex items-center gap-2 px-5 py-2.5 border-b border-base-300/40 bg-base-100/80 backdrop-blur-sm flex-shrink-0">
            {/* Emoji picker */}
            <div className="relative group">
              <button className="text-xl hover:opacity-70 transition-opacity">{activeNote.coverEmoji || "📝"}</button>
              <div className="absolute top-8 left-0 z-20 hidden group-hover:flex flex-wrap gap-1 bg-base-200 border border-base-300/60 rounded-2xl p-2 shadow-glass w-52">
                {EMOJIS.map((e) => (
                  <button key={e} onClick={() => updateNote(activeNote._id, { coverEmoji: e })} className="text-xl hover:scale-125 transition-transform w-8 h-8 flex items-center justify-center rounded-lg hover:bg-base-300/50">
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-1 ml-auto">
              <button
                onClick={() => setViewMode(viewMode === "edit" ? "preview" : "edit")}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${viewMode === "preview" ? "bg-primary/15 text-primary" : "text-base-content/50 hover:text-base-content"}`}
              >
                {viewMode === "edit" ? "Preview" : "Edit"}
              </button>
              <button
                onClick={() => updateNote(activeNote._id, { isPinned: !activeNote.isPinned })}
                className={`btn-ghost-sm ${activeNote.isPinned ? "text-primary" : ""}`}
                title="Pin"
              >
                <PinIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => deleteNote(activeNote._id)}
                className="btn-ghost-sm hover:text-error"
                title="Delete note"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
              {isSaving && <LoaderIcon className="w-4 h-4 animate-spin text-base-content/30 self-center" />}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {viewMode === "edit" ? (
              <div className="max-w-3xl mx-auto p-6 space-y-3">
                <input
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Note title..."
                  className="w-full text-2xl font-bold text-base-content bg-transparent border-none outline-none placeholder-base-content/20"
                />
                <textarea
                  value={content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder={`Start writing... (Markdown supported)\n\n# Heading 1\n## Heading 2\n- List item\n**bold** *italic* \`code\`\n\n\`\`\`js\nconsole.log('Hello!');\n\`\`\``}
                  className="w-full min-h-[400px] text-base-content text-sm leading-relaxed bg-transparent border-none outline-none resize-none placeholder-base-content/25 font-mono"
                  style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
                />
              </div>
            ) : (
              <div className="max-w-3xl mx-auto p-6">
                <h1 className="text-2xl font-bold text-base-content mb-4">{title || "Untitled"}</h1>
                <div className="prose prose-sm max-w-none text-base-content prose-headings:text-base-content prose-code:bg-base-300/60 prose-code:text-primary prose-pre:bg-base-300/40 prose-blockquote:border-primary">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{content || "*Nothing written yet.*"}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-base-content/40">
          <StickyNoteIcon className="w-12 h-12 mb-4 opacity-20" />
          <p className="text-sm mb-2">Select a note or create one</p>
          <button onClick={handleCreate} className="text-primary text-sm hover:underline font-medium">+ New note</button>
        </div>
      )}
    </div>
  );
}
