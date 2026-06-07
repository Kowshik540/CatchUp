import { useState, useRef, useEffect } from "react";
import {
  CheckIcon, TrashIcon, MoreVerticalIcon, StarIcon, ReplyIcon,
  PencilIcon, DownloadIcon, FileIcon, PlayIcon, PauseIcon, ForwardIcon,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";

// ── Ticks ─────────────────────────────────────────────────────────────────────
function Ticks({ msg }) {
  const { authUser } = useAuthStore();
  const isMine = msg.senderId === authUser._id || msg.senderId?._id === authUser._id;
  if (!isMine) return null;
  if (msg.isOptimistic) return <CheckIcon className="w-3 h-3 text-slate-400" />;
  if (msg.readAt) return (
    <span className="inline-flex"><CheckIcon className="w-3 h-3 text-blue-400 -mr-1.5" /><CheckIcon className="w-3 h-3 text-blue-400" /></span>
  );
  if (msg.deliveredAt) return (
    <span className="inline-flex"><CheckIcon className="w-3 h-3 text-slate-400 -mr-1.5" /><CheckIcon className="w-3 h-3 text-slate-400" /></span>
  );
  return <CheckIcon className="w-3 h-3 text-slate-400" />;
}

// ── Audio player ──────────────────────────────────────────────────────────────
function AudioPlayer({ src, duration }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef(null);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); } else { audioRef.current.play(); }
    setPlaying(!playing);
  };

  const formatTime = (s) => {
    const t = isNaN(s) ? 0 : Math.floor(s);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  };

  return (
    <div className="flex items-center gap-2 min-w-[180px]">
      <audio
        ref={audioRef}
        src={src}
        onTimeUpdate={(e) => {
          const dur = e.target.duration || duration || 1;
          setProgress((e.target.currentTime / dur) * 100);
          setCurrentTime(e.target.currentTime);
        }}
        onEnded={() => { setPlaying(false); setProgress(0); setCurrentTime(0); }}
      />
      <button onClick={toggle} className="flex-shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
        {playing ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
      </button>
      <div className="flex-1">
        <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-cyan-400 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
        <div className="flex justify-between mt-0.5">
          <span className="text-[10px] opacity-60">{formatTime(currentTime)}</span>
          <span className="text-[10px] opacity-60">{formatTime(duration || 0)}</span>
        </div>
      </div>
    </div>
  );
}

// ── Document attachment ────────────────────────────────────────────────────────
function DocAttachment({ doc, isMine }) {
  const sizeStr = doc.size
    ? doc.size > 1024 * 1024
      ? `${(doc.size / 1024 / 1024).toFixed(1)} MB`
      : `${Math.round(doc.size / 1024)} KB`
    : "";

  const icon = doc.mimeType?.includes("pdf")
    ? "📄" : doc.mimeType?.includes("image")
    ? "🖼️" : doc.mimeType?.includes("zip") || doc.mimeType?.includes("rar")
    ? "🗜️" : doc.mimeType?.includes("video")
    ? "🎬" : doc.mimeType?.includes("audio")
    ? "🎵" : "📎";

  return (
    <a
      href={doc.url}
      target="_blank"
      rel="noreferrer"
      className={`flex items-center gap-2 rounded-lg px-3 py-2 mb-1 min-w-[180px] ${isMine ? "bg-white/10 hover:bg-white/20" : "bg-slate-800/60 hover:bg-slate-700"} transition-colors`}
      download={doc.name}
    >
      <span className="text-xl flex-shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{doc.name}</p>
        {sizeStr && <p className="text-[10px] opacity-60">{sizeStr}</p>}
      </div>
      <DownloadIcon className="w-4 h-4 opacity-60 flex-shrink-0" />
    </a>
  );
}

// ── Reply preview inside bubble ───────────────────────────────────────────────
function ReplyPreviewInBubble({ reply, isMine }) {
  if (!reply) return null;
  const preview = reply.text
    ? reply.text.slice(0, 50) + (reply.text.length > 50 ? "..." : "")
    : reply.image ? "📷 Photo" : reply.document ? `📄 ${reply.document.name}` : reply.audio ? "🎤 Voice" : "...";

  return (
    <div className={`text-xs rounded-lg px-2 py-1 mb-1.5 border-l-2 ${isMine ? "bg-white/10 border-white/40" : "bg-slate-800/50 border-cyan-500"}`}>
      <span className="opacity-60">{preview}</span>
    </div>
  );
}

// ── Reactions bar ─────────────────────────────────────────────────────────────
const QUICK_EMOJIS = ["❤️","😂","👍","😮","😢","🙏"];

function ReactionsBar({ msg }) {
  const { reactToMessage } = useChatStore();
  const { authUser } = useAuthStore();
  const [showPicker, setShowPicker] = useState(false);

  const counts = {};
  (msg.reactions || []).forEach(({ emoji }) => { counts[emoji] = (counts[emoji] || 0) + 1; });

  const myReaction = (msg.reactions || []).find(
    (r) => r.userId === authUser._id || r.userId?._id === authUser._id
  )?.emoji;

  return (
    <div className="flex flex-wrap gap-0.5 mt-1 items-center">
      {Object.entries(counts).map(([emoji, count]) => (
        <button
          key={emoji}
          onClick={() => reactToMessage(msg._id, emoji)}
          className={`text-xs px-1.5 py-0.5 rounded-full border transition-colors ${myReaction === emoji ? "bg-cyan-500/30 border-cyan-500/50" : "bg-slate-700/60 border-slate-600/50 hover:bg-slate-600/60"}`}
        >
          {emoji} {count > 1 && <span className="opacity-70">{count}</span>}
        </button>
      ))}
      <button
        onClick={() => setShowPicker((v) => !v)}
        className="text-[10px] text-slate-500 hover:text-slate-300 px-1 transition-colors"
      >
        +
      </button>
      {showPicker && (
        <div className="flex gap-1 ml-1 flex-wrap">
          {QUICK_EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => { reactToMessage(msg._id, e); setShowPicker(false); }}
              className="text-base hover:scale-125 transition-transform"
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main bubble ───────────────────────────────────────────────────────────────
function MessageBubble({ msg }) {
  const { authUser } = useAuthStore();
  const { deleteMessage, starMessage, setReplyingTo, editMessage, sendMessage, selectedUser, selectedGroup } = useChatStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const menuRef = useRef(null);

  const isMine = msg.senderId === authUser._id || msg.senderId?._id === authUser._id;
  const isStarred = (msg.starredBy || []).some((id) => id === authUser._id || id?._id === authUser._id);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    if (menuOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const timeStr = new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

  const handleForward = () => {
    // Simple forward — re-send to same conversation with forwarded flag
    if (msg.text) sendMessage({ text: msg.text, isForwarded: true });
    else if (msg.image) sendMessage({ image: msg.image, isForwarded: true });
    setMenuOpen(false);
  };

  if (msg.deletedForEveryone) {
    return (
      <div className={`chat ${isMine ? "chat-end" : "chat-start"}`}>
        <div className="chat-bubble bg-slate-700/40 text-slate-500 italic text-xs">🚫 This message was deleted</div>
      </div>
    );
  }

  if (editing) {
    return (
      <div className={`chat ${isMine ? "chat-end" : "chat-start"}`}>
        <div className={`max-w-xs md:max-w-sm lg:max-w-md ${isMine ? "ml-auto" : "mr-auto"}`}>
          <form
            onSubmit={(e) => { e.preventDefault(); editMessage(msg._id, editText); setEditing(false); }}
            className="flex gap-2"
          >
            <input
              autoFocus
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-3 py-1.5 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
            <button type="submit" className="text-xs bg-cyan-500 text-white px-3 py-1.5 rounded-lg hover:bg-cyan-600">Save</button>
            <button type="button" onClick={() => setEditing(false)} className="text-xs bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-600">Cancel</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={`chat ${isMine ? "chat-end" : "chat-start"} group`}>
      {/* Sender name in groups */}
      {!isMine && msg.senderId?.fullName && (
        <div className="chat-header text-xs text-slate-400 mb-0.5">{msg.senderId.fullName}</div>
      )}

      <div
        className={`chat-bubble relative max-w-xs md:max-w-sm lg:max-w-md ${
          isMine
            ? "bg-gradient-to-br from-cyan-600 to-cyan-700 text-white"
            : "bg-slate-700 text-slate-100"
        }`}
      >
        {/* Forward indicator */}
        {msg.isForwarded && (
          <div className="flex items-center gap-1 text-[10px] opacity-60 mb-1">
            <ForwardIcon className="w-3 h-3" />
            <span>Forwarded</span>
          </div>
        )}

        {/* Reply preview */}
        {msg.replyTo && <ReplyPreviewInBubble reply={msg.replyTo} isMine={isMine} />}

        {/* Star indicator */}
        {isStarred && <StarIcon className="w-3 h-3 text-yellow-400 absolute -top-1.5 -left-1.5 fill-yellow-400" />}

        {/* Content */}
        {msg.image && (
          <a href={msg.image} target="_blank" rel="noreferrer">
            <img src={msg.image} alt="Shared" className="rounded-lg max-h-56 w-full object-cover mb-1 cursor-pointer hover:opacity-90 transition-opacity" />
          </a>
        )}
        {msg.document && <DocAttachment doc={msg.document} isMine={isMine} />}
        {msg.audio && <AudioPlayer src={msg.audio} duration={msg.audioDuration} />}
        {msg.text && <p className="text-sm leading-relaxed break-words">{msg.text}</p>}

        {/* Edited badge */}
        {msg.isEdited && <span className="text-[9px] opacity-50 italic"> (edited)</span>}

        {/* Time + ticks */}
        <div className={`flex items-center gap-1 mt-1 ${isMine ? "justify-end" : "justify-start"}`}>
          <span className="text-[10px] opacity-60">{timeStr}</span>
          <Ticks msg={msg} />
        </div>

        {/* Context menu trigger */}
        <button
          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-black/20"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Options"
        >
          <MoreVerticalIcon className="w-3.5 h-3.5" />
        </button>

        {/* Context menu */}
        {menuOpen && (
          <div
            ref={menuRef}
            className={`absolute z-30 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 w-48 text-sm ${isMine ? "right-0 top-7" : "left-0 top-7"}`}
          >
            <button
              onClick={() => { setReplyingTo(msg); setMenuOpen(false); }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              <ReplyIcon className="w-4 h-4" /> Reply
            </button>
            <button
              onClick={() => { starMessage(msg._id); setMenuOpen(false); }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              <StarIcon className="w-4 h-4" /> {isStarred ? "Unstar" : "Star"}
            </button>
            {isMine && msg.text && (
              <button
                onClick={() => { setEditText(msg.text); setEditing(true); setMenuOpen(false); }}
                className="flex items-center gap-2.5 w-full px-3 py-2 text-slate-300 hover:bg-slate-700 transition-colors"
              >
                <PencilIcon className="w-4 h-4" /> Edit
              </button>
            )}
            <button
              onClick={handleForward}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              <ForwardIcon className="w-4 h-4" /> Forward
            </button>
            <div className="h-px bg-slate-700 my-1" />
            <button
              onClick={() => { deleteMessage(msg._id, false); setMenuOpen(false); }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <TrashIcon className="w-4 h-4" /> Delete for me
            </button>
            {isMine && (
              <button
                onClick={() => { deleteMessage(msg._id, true); setMenuOpen(false); }}
                className="flex items-center gap-2.5 w-full px-3 py-2 text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <TrashIcon className="w-4 h-4" /> Delete for everyone
              </button>
            )}
          </div>
        )}
      </div>

      {/* Reactions */}
      <ReactionsBar msg={msg} />
    </div>
  );
}

export default MessageBubble;
