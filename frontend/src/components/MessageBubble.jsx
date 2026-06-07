import { useState, useRef, useEffect } from "react";
import {
  CheckIcon, TrashIcon, MoreVerticalIcon, StarIcon, ReplyIcon,
  PencilIcon, DownloadIcon, PlayIcon, PauseIcon, ForwardIcon, CopyIcon,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";

/* ── Read receipt ticks ─────────────────────────────────────────────────── */
function Ticks({ msg }) {
  const { authUser } = useAuthStore();
  const isMine = msg.senderId === authUser._id || msg.senderId?._id === authUser._id;
  if (!isMine) return null;
  if (msg.isOptimistic) {
    return <CheckIcon className="w-3 h-3 text-base-content/30" />;
  }
  if (msg.readAt) {
    return (
      <span className="inline-flex items-center">
        <CheckIcon className="w-3 h-3 text-info -mr-1.5" />
        <CheckIcon className="w-3 h-3 text-info" />
      </span>
    );
  }
  if (msg.deliveredAt) {
    return (
      <span className="inline-flex items-center">
        <CheckIcon className="w-3 h-3 text-base-content/40 -mr-1.5" />
        <CheckIcon className="w-3 h-3 text-base-content/40" />
      </span>
    );
  }
  return <CheckIcon className="w-3 h-3 text-base-content/30" />;
}

/* ── Voice note player ──────────────────────────────────────────────────── */
function AudioPlayer({ src, duration, isMine }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef(null);

  const toggle = () => {
    if (!audioRef.current) return;
    playing ? audioRef.current.pause() : audioRef.current.play();
    setPlaying(!playing);
  };

  const fmt = (s) => `${Math.floor((isNaN(s) ? 0 : s) / 60)}:${String(Math.floor((isNaN(s) ? 0 : s) % 60)).padStart(2, "0")}`;

  return (
    <div className="flex items-center gap-2.5 py-1 min-w-[180px] max-w-[220px]">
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
      <button
        onClick={toggle}
        className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
          isMine ? "bg-white/20 hover:bg-white/30" : "bg-primary/15 hover:bg-primary/25 text-primary"
        }`}
      >
        {playing ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
      </button>
      <div className="flex-1">
        {/* Waveform-like bar */}
        <div className="h-1.5 bg-current/20 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${isMine ? "bg-white/70" : "bg-primary/70"}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] opacity-50">{fmt(currentTime)}</span>
          <span className="text-[10px] opacity-50">{fmt(duration || 0)}</span>
        </div>
      </div>
    </div>
  );
}

/* ── Document card ──────────────────────────────────────────────────────── */
function DocAttachment({ doc, isMine }) {
  const size = doc.size
    ? doc.size > 1024 * 1024
      ? `${(doc.size / 1024 / 1024).toFixed(1)} MB`
      : `${Math.round(doc.size / 1024)} KB`
    : "";

  const ext = doc.name?.split(".").pop()?.toUpperCase() || "FILE";
  const extColors = {
    PDF: "text-red-400 bg-red-500/10",
    DOC: "text-blue-400 bg-blue-500/10",
    DOCX: "text-blue-400 bg-blue-500/10",
    XLS: "text-green-400 bg-green-500/10",
    XLSX: "text-green-400 bg-green-500/10",
    ZIP: "text-yellow-400 bg-yellow-500/10",
    RAR: "text-yellow-400 bg-yellow-500/10",
    MP4: "text-purple-400 bg-purple-500/10",
    MP3: "text-pink-400 bg-pink-500/10",
  };
  const colorClass = extColors[ext] || "text-base-content/60 bg-base-300/30";

  return (
    <a
      href={doc.url}
      target="_blank"
      rel="noreferrer"
      download={doc.name}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 mb-1 min-w-[180px] max-w-[240px] transition-all ${
        isMine ? "bg-white/10 hover:bg-white/20" : "bg-base-300/30 hover:bg-base-300/50"
      }`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${colorClass}`}>
        {ext.slice(0, 4)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{doc.name}</p>
        {size && <p className="text-[10px] opacity-50">{size}</p>}
      </div>
      <DownloadIcon className="w-3.5 h-3.5 opacity-50 flex-shrink-0" />
    </a>
  );
}

/* ── Reply preview inside bubble ───────────────────────────────────────── */
function ReplyPreviewBubble({ reply, isMine }) {
  if (!reply) return null;
  const preview = reply.text
    ? reply.text.slice(0, 60) + (reply.text.length > 60 ? "…" : "")
    : reply.image ? "📷 Photo"
    : reply.document ? `📎 ${reply.document.name}`
    : reply.audio ? "🎤 Voice note"
    : "…";

  return (
    <div className={`rounded-lg px-2.5 py-1.5 mb-2 border-l-2 text-xs ${
      isMine ? "bg-white/10 border-white/40 text-white/70" : "bg-base-300/30 border-primary text-base-content/60"
    }`}>
      {preview}
    </div>
  );
}

/* ── Reaction bar ───────────────────────────────────────────────────────── */
const QUICK_EMOJIS = ["❤️", "😂", "👍", "😮", "😢", "🙏", "🔥", "👏"];

function ReactionsBar({ msg }) {
  const { reactToMessage } = useChatStore();
  const { authUser } = useAuthStore();
  const [showPicker, setShowPicker] = useState(false);

  const counts = {};
  (msg.reactions || []).forEach(({ emoji }) => { counts[emoji] = (counts[emoji] || 0) + 1; });

  const myReaction = (msg.reactions || []).find(
    (r) => r.userId === authUser._id || r.userId?._id === authUser._id
  )?.emoji;

  if (!Object.keys(counts).length && !showPicker) return null;

  return (
    <div className="flex flex-wrap gap-1 mt-1 items-center">
      {Object.entries(counts).map(([emoji, count]) => (
        <button
          key={emoji}
          onClick={() => reactToMessage(msg._id, emoji)}
          className={`text-xs px-2 py-0.5 rounded-full border transition-all active:scale-90 ${
            myReaction === emoji
              ? "bg-primary/20 border-primary/40 text-primary"
              : "bg-base-200/60 border-base-300/40 text-base-content/70 hover:bg-base-300/50"
          }`}
        >
          {emoji}{count > 1 && <span className="ml-0.5 opacity-70">{count}</span>}
        </button>
      ))}
      <button
        onClick={() => setShowPicker((v) => !v)}
        className="text-base-content/30 hover:text-base-content/60 text-sm px-1 transition-colors"
        title="React"
      >
        {showPicker ? "✕" : "＋"}
      </button>
      {showPicker && (
        <div className="flex gap-1 flex-wrap mt-1">
          {QUICK_EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => { reactToMessage(msg._id, e); setShowPicker(false); }}
              className="text-base hover:scale-125 transition-transform active:scale-90"
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Main MessageBubble ─────────────────────────────────────────────────── */
export default function MessageBubble({ msg }) {
  const { authUser } = useAuthStore();
  const { deleteMessage, starMessage, setReplyingTo, editMessage, sendMessage } = useChatStore();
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

  const handleCopy = () => {
    if (msg.text) {
      navigator.clipboard.writeText(msg.text).then(() => toast.success("Copied!"));
    }
    setMenuOpen(false);
  };

  const handleForward = () => {
    if (msg.text) sendMessage({ text: msg.text, isForwarded: true });
    else if (msg.image) sendMessage({ image: msg.image, isForwarded: true });
    setMenuOpen(false);
  };

  /* Deleted message */
  if (msg.deletedForEveryone) {
    return (
      <div className={`flex ${isMine ? "justify-end" : "justify-start"} mb-1`}>
        <div className="px-4 py-2 rounded-2xl bg-base-300/30 border border-base-300/30 text-base-content/40 italic text-xs max-w-xs">
          🚫 This message was deleted
        </div>
      </div>
    );
  }

  /* Edit mode */
  if (editing) {
    return (
      <div className={`flex ${isMine ? "justify-end" : "justify-start"} mb-1`}>
        <form
          onSubmit={(e) => { e.preventDefault(); editMessage(msg._id, editText); setEditing(false); }}
          className="flex gap-2 w-full max-w-sm"
        >
          <input
            autoFocus
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="flex-1 bg-base-200 border border-base-300 rounded-xl px-3 py-2 text-base-content text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button type="submit" className="px-3 py-2 bg-primary text-white text-xs rounded-xl hover:bg-primary/80 font-medium">Save</button>
          <button type="button" onClick={() => setEditing(false)} className="px-3 py-2 bg-base-300 text-base-content/70 text-xs rounded-xl hover:bg-base-300/80">✕</button>
        </form>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${isMine ? "items-end" : "items-start"} mb-1 group`}>
      {/* Sender name in groups */}
      {!isMine && msg.senderId?.fullName && (
        <span className="text-[10px] text-primary font-semibold ml-1 mb-0.5">{msg.senderId.fullName}</span>
      )}

      <div className="relative flex items-end gap-1.5">
        {/* The bubble */}
        <div
          className={`relative max-w-[min(320px,75vw)] rounded-2xl px-3.5 py-2.5 shadow-message ${
            isMine
              ? "bubble-sent rounded-br-sm ml-8"
              : "bubble-received rounded-bl-sm mr-8"
          }`}
        >
          {/* Forwarded label */}
          {msg.isForwarded && (
            <div className={`flex items-center gap-1 text-[10px] mb-1.5 ${isMine ? "text-white/50" : "text-base-content/40"}`}>
              <ForwardIcon className="w-3 h-3" />
              Forwarded
            </div>
          )}

          {/* Reply context */}
          {msg.replyTo && <ReplyPreviewBubble reply={msg.replyTo} isMine={isMine} />}

          {/* Star indicator */}
          {isStarred && (
            <StarIcon className="w-3 h-3 text-warning fill-warning absolute -top-1.5 -left-1.5" />
          )}

          {/* Image */}
          {msg.image && (
            <a href={msg.image} target="_blank" rel="noreferrer" className="block mb-1.5">
              <img
                src={msg.image}
                alt="Shared"
                className="rounded-xl max-h-60 w-full object-cover hover:opacity-90 transition-opacity"
                loading="lazy"
              />
            </a>
          )}

          {/* Document */}
          {msg.document && <DocAttachment doc={msg.document} isMine={isMine} />}

          {/* Audio */}
          {msg.audio && <AudioPlayer src={msg.audio} duration={msg.audioDuration} isMine={isMine} />}

          {/* Text */}
          {msg.text && (
            <p className={`text-sm leading-relaxed break-words ${isMine ? "text-white" : "text-base-content"}`}>
              {msg.text}
            </p>
          )}

          {/* Edited + time + ticks */}
          <div className={`flex items-center gap-1 mt-1.5 ${isMine ? "justify-end" : "justify-start"}`}>
            {msg.isEdited && (
              <span className={`text-[9px] ${isMine ? "text-white/40" : "text-base-content/35"} italic`}>edited</span>
            )}
            <span className={`text-[10px] ${isMine ? "text-white/50" : "text-base-content/40"}`}>{timeStr}</span>
            <Ticks msg={msg} />
          </div>

          {/* Context menu trigger — appears on hover */}
          <button
            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded-lg hover:bg-black/10"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Message options"
          >
            <MoreVerticalIcon className="w-3.5 h-3.5" />
          </button>

          {/* Context menu */}
          {menuOpen && (
            <div
              ref={menuRef}
              className={`absolute z-30 bg-base-200 border border-base-300/60 rounded-2xl shadow-glass py-1.5 w-48 text-sm animate-fade-in ${
                isMine ? "right-0 top-8" : "left-0 top-8"
              }`}
            >
              <button onClick={() => { setReplyingTo(msg); setMenuOpen(false); }}
                className="flex items-center gap-3 w-full px-4 py-2 text-base-content hover:bg-base-300/50 transition-colors">
                <ReplyIcon className="w-4 h-4" /> Reply
              </button>
              {msg.text && (
                <button onClick={handleCopy}
                  className="flex items-center gap-3 w-full px-4 py-2 text-base-content hover:bg-base-300/50 transition-colors">
                  <CopyIcon className="w-4 h-4" /> Copy
                </button>
              )}
              <button onClick={() => { starMessage(msg._id); setMenuOpen(false); }}
                className="flex items-center gap-3 w-full px-4 py-2 text-base-content hover:bg-base-300/50 transition-colors">
                <StarIcon className="w-4 h-4 text-warning" /> {isStarred ? "Unstar" : "Star"}
              </button>
              {isMine && msg.text && (
                <button onClick={() => { setEditText(msg.text); setEditing(true); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full px-4 py-2 text-base-content hover:bg-base-300/50 transition-colors">
                  <PencilIcon className="w-4 h-4" /> Edit
                </button>
              )}
              <button onClick={handleForward}
                className="flex items-center gap-3 w-full px-4 py-2 text-base-content hover:bg-base-300/50 transition-colors">
                <ForwardIcon className="w-4 h-4" /> Forward
              </button>
              <div className="h-px bg-base-300/60 mx-3 my-1" />
              <button onClick={() => { deleteMessage(msg._id, false); setMenuOpen(false); }}
                className="flex items-center gap-3 w-full px-4 py-2 text-error hover:bg-error/10 transition-colors">
                <TrashIcon className="w-4 h-4" /> Delete for me
              </button>
              {isMine && (
                <button onClick={() => { deleteMessage(msg._id, true); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full px-4 py-2 text-error hover:bg-error/10 transition-colors">
                  <TrashIcon className="w-4 h-4" /> Delete for everyone
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reactions below the bubble */}
      <ReactionsBar msg={msg} />
    </div>
  );
}
