import { useState, useRef, useEffect } from "react";
import {
  CheckIcon, TrashIcon, MoreVerticalIcon, StarIcon, ReplyIcon,
  PencilIcon, DownloadIcon, PlayIcon, PauseIcon, ForwardIcon,
  CopyIcon, XIcon, SearchIcon, SendIcon,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";

/* ── Read receipts ───────────────────────────────────────────────────────── */
function ReadTicks({ msg, isMine }) {
  if (!isMine) return null;
  if (msg.isOptimistic) return <CheckIcon className="w-3.5 h-3.5 opacity-50" />;
  if (msg.readAt) return (
    <span className="inline-flex items-center">
      <CheckIcon className="w-3.5 h-3.5 text-info -mr-1" />
      <CheckIcon className="w-3.5 h-3.5 text-info" />
    </span>
  );
  if (msg.deliveredAt) return (
    <span className="inline-flex items-center">
      <CheckIcon className="w-3.5 h-3.5 opacity-60 -mr-1" />
      <CheckIcon className="w-3.5 h-3.5 opacity-60" />
    </span>
  );
  return <CheckIcon className="w-3.5 h-3.5 opacity-50" />;
}

/* ── Audio waveform player ───────────────────────────────────────────────── */
const WAVE_BARS = 20;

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

  const fmt = (s) => {
    const t = isNaN(s) ? 0 : Math.floor(s);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  };

  const bars = Array.from({ length: WAVE_BARS }, (_, i) => {
    const h = 20 + Math.sin(i * 0.9) * 12 + Math.cos(i * 0.4) * 8;
    return Math.max(4, Math.min(30, h));
  });

  return (
    <div className="flex items-center gap-2.5 py-0.5 min-w-[200px] max-w-[240px]">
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
        className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-90 ${
          isMine ? "bg-white/20 hover:bg-white/30 text-white" : "bg-primary/15 hover:bg-primary/25 text-primary"
        }`}
      >
        {playing ? <PauseIcon className="w-[17px] h-[17px]" /> : <PlayIcon className="w-[17px] h-[17px] ml-0.5" />}
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-[2px] h-8 mb-0.5">
          {bars.map((h, i) => {
            const filled = (i / WAVE_BARS) * 100 <= progress;
            return (
              <div
                key={i}
                className={`rounded-full flex-1 transition-colors ${
                  filled
                    ? isMine ? "bg-white/80" : "bg-primary/80"
                    : isMine ? "bg-white/25" : "bg-base-content/20"
                }`}
                style={{ height: `${h}px` }}
              />
            );
          })}
        </div>
        <div className="flex justify-between">
          <span className={`text-[10px] ${isMine ? "text-white/50" : "text-base-content/40"}`}>{fmt(currentTime)}</span>
          <span className={`text-[10px] ${isMine ? "text-white/50" : "text-base-content/40"}`}>{fmt(duration || 0)}</span>
        </div>
      </div>
    </div>
  );
}

/* ── Document card ───────────────────────────────────────────────────────── */
function DocCard({ doc, isMine }) {
  const [downloading, setDownloading] = useState(false);

  const ext = doc.name?.split(".").pop()?.toUpperCase() || "FILE";
  const size = doc.size
    ? doc.size > 1024 * 1024
      ? `${(doc.size / 1024 / 1024).toFixed(1)} MB`
      : `${Math.round(doc.size / 1024)} KB`
    : "";

  const COLOR = {
    PDF: "text-red-400 bg-red-500/15",
    DOC: "text-blue-400 bg-blue-500/15",
    DOCX: "text-blue-400 bg-blue-500/15",
    XLS: "text-emerald-400 bg-emerald-500/15",
    XLSX: "text-emerald-400 bg-emerald-500/15",
    ZIP: "text-amber-400 bg-amber-500/15",
    RAR: "text-amber-400 bg-amber-500/15",
    MP4: "text-violet-400 bg-violet-500/15",
    MP3: "text-pink-400 bg-pink-500/15",
  };
  const color = COLOR[ext] || "text-sky-400 bg-sky-500/15";

  /**
   * Download via fetch → blob → anchor click.
   * This bypasses the cross-origin restriction on the HTML `download` attribute.
   */
  const handleDownload = async (e) => {
    e.preventDefault();
    if (downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(doc.url);
      if (!response.ok) throw new Error("Network error");
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = doc.name || "file";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch {
      // Fallback: just open in new tab
      window.open(doc.url, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 min-w-[200px] max-w-[260px] ${
        isMine ? "bg-white/10" : "bg-base-300/30"
      }`}
    >
      {/* File type badge */}
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold flex-shrink-0 ${color}`}>
        {ext.slice(0, 4)}
      </div>

      {/* Name + size */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium truncate">{doc.name}</p>
        {size && <p className="text-[10px] opacity-50 mt-0.5">{size}</p>}
      </div>

      {/* Download button */}
      <button
        onClick={handleDownload}
        disabled={downloading}
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90 ${
          isMine ? "hover:bg-white/20" : "hover:bg-base-300/60"
        } ${downloading ? "opacity-40" : "opacity-70 hover:opacity-100"}`}
        title="Download file"
        aria-label="Download file"
      >
        {downloading ? (
          <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <DownloadIcon className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}

/* ── Reply preview inside bubble ────────────────────────────────────────── */
function ReplyPreview({ reply, isMine }) {
  if (!reply) return null;
  const preview = reply.text
    ? reply.text.slice(0, 55) + (reply.text.length > 55 ? "…" : "")
    : reply.image ? "📷 Photo"
    : reply.document ? `📎 ${reply.document.name}`
    : reply.audio ? "🎤 Voice note" : "…";

  return (
    <div className={`rounded-lg px-2.5 py-2 mb-2 border-l-[3px] ${
      isMine ? "bg-black/15 border-white/50" : "bg-base-300/30 border-primary"
    }`}>
      <p className={`text-[11px] leading-snug ${isMine ? "text-white/60" : "text-base-content/50"}`}>{preview}</p>
    </div>
  );
}

/* ── Reactions ───────────────────────────────────────────────────────────── */
const QUICK_REACTIONS = ["❤️", "😂", "😮", "😢", "👍", "🙏", "🔥", "👏"];

function ReactionsDisplay({ msg }) {
  const { reactToMessage } = useChatStore();
  const { authUser } = useAuthStore();
  const [showPicker, setShowPicker] = useState(false);

  const grouped = {};
  (msg.reactions || []).forEach(({ emoji, userId }) => {
    if (!grouped[emoji]) grouped[emoji] = { count: 0, mine: false };
    grouped[emoji].count++;
    if (userId === authUser._id || userId?._id === authUser._id) grouped[emoji].mine = true;
  });

  const entries = Object.entries(grouped);
  if (!entries.length && !showPicker) return null;

  return (
    <div className="flex flex-wrap gap-1 mt-1.5 items-center">
      {entries.map(([emoji, { count, mine }]) => (
        <button
          key={emoji}
          onClick={() => reactToMessage(msg._id, emoji)}
          className={`flex items-center gap-0.5 text-[13px] px-2 py-0.5 rounded-full border transition-all active:scale-90 ${
            mine ? "bg-primary/25 border-primary/40" : "bg-base-200/70 border-base-300/50 hover:bg-base-300/70"
          }`}
        >
          {emoji}{count > 1 && <span className="text-[10px] opacity-70 ml-0.5">{count}</span>}
        </button>
      ))}
      <button
        onClick={() => setShowPicker((v) => !v)}
        className="w-6 h-6 rounded-full flex items-center justify-center bg-base-300/50 text-base-content/50 hover:bg-base-300 transition-all text-[13px]"
      >
        {showPicker ? "×" : "+"}
      </button>
      {showPicker && (
        <div className="flex gap-1 mt-0.5">
          {QUICK_REACTIONS.map((e) => (
            <button
              key={e}
              onClick={() => { reactToMessage(msg._id, e); setShowPicker(false); }}
              className="text-[18px] hover:scale-125 active:scale-90 transition-transform"
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Forward Modal — pick a contact to forward to ───────────────────────── */
function ForwardModal({ msg, onClose }) {
  const { contacts, getContacts, sendMessage, setSelectedUser, getChatPartners } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState(null); // contactId being sent to
  const [sent, setSent] = useState({}); // { contactId: true }

  useEffect(() => {
    getContacts();
  }, []);

  const filtered = contacts.filter((c) =>
    c.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const forwardTo = async (contact) => {
    if (sent[contact._id] || sending === contact._id) return;
    setSending(contact._id);
    try {
      // Build payload from the original message
      const payload = { isForwarded: true };
      if (msg.text) payload.text = msg.text;
      if (msg.image) payload.image = msg.image;
      if (msg.document) payload.document = msg.document;
      if (msg.audio) payload.audio = msg.audio;
      if (msg.audioDuration) payload.audioDuration = msg.audioDuration;

      await axiosInstance.post(`/messages/${contact._id}`, payload);
      setSent((prev) => ({ ...prev, [contact._id]: true }));
      getChatPartners(); // refresh chat list
    } catch {
      toast.error("Failed to forward");
    } finally {
      setSending(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fade-in">
      <div className="bg-base-200 border border-base-300/50 rounded-2xl w-full max-w-sm shadow-float max-h-[70vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-base-300/40 flex-shrink-0">
          <div className="flex items-center gap-2">
            <ForwardIcon className="w-4 h-4 text-primary" />
            <h3 className="text-base-content font-semibold text-sm">Forward to</h3>
          </div>
          <button onClick={onClose} className="btn-icon-sm">
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-2.5 flex-shrink-0">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-base-content/30" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contacts..."
              className="w-full bg-base-300/50 rounded-xl py-2 pl-8.5 pr-3 text-sm text-base-content placeholder-base-content/35 focus:outline-none focus:ring-1 focus:ring-primary/40"
            />
          </div>
        </div>

        {/* Contact list */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-base-content/35 text-sm">
              {contacts.length === 0 ? "No contacts yet" : "No contacts match"}
            </div>
          ) : (
            filtered.map((contact) => {
              const isSent = sent[contact._id];
              const isSending = sending === contact._id;
              return (
                <div
                  key={contact._id}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-base-300/40 transition-colors"
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={contact.profilePic || "/avatar.png"}
                      className="w-10 h-10 rounded-full object-cover"
                      alt={contact.fullName}
                    />
                    {onlineUsers.includes(contact._id) && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-primary rounded-full border-2 border-base-200" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base-content font-medium text-sm truncate">{contact.fullName}</p>
                  </div>
                  <button
                    onClick={() => forwardTo(contact)}
                    disabled={isSent || isSending}
                    className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-90 ${
                      isSent
                        ? "bg-success/15 text-success"
                        : "bg-primary/15 text-primary hover:bg-primary/25"
                    } disabled:opacity-60`}
                    title={isSent ? "Sent!" : "Forward"}
                  >
                    {isSending ? (
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    ) : isSent ? (
                      <CheckIcon className="w-4 h-4" />
                    ) : (
                      <SendIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {Object.keys(sent).length > 0 && (
          <div className="px-4 py-3 border-t border-base-300/40 flex-shrink-0">
            <button
              onClick={onClose}
              className="w-full py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 active:scale-95 transition-all"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main MessageBubble ──────────────────────────────────────────────────── */
export default function MessageBubble({ msg }) {
  const { authUser } = useAuthStore();
  const { deleteMessage, starMessage, setReplyingTo, editMessage } = useChatStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const [showForward, setShowForward] = useState(false);
  const menuRef = useRef(null);

  const isMine = msg.senderId === authUser._id || msg.senderId?._id === authUser._id;
  const isStarred = (msg.starredBy || []).some(
    (id) => id === authUser._id || id?._id === authUser._id
  );

  useEffect(() => {
    const h = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    if (menuOpen) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [menuOpen]);

  const time = new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

  const handleCopy = () => {
    if (msg.text) navigator.clipboard.writeText(msg.text).then(() => toast.success("Copied!"));
    setMenuOpen(false);
  };

  // Deleted message
  if (msg.deletedForEveryone) {
    return (
      <div className={`flex ${isMine ? "justify-end" : "justify-start"} mb-0.5 px-3`}>
        <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-base-300/30 border border-base-300/30 text-base-content/35 italic text-[13px]">
          <span className="opacity-60">🚫</span> This message was deleted
        </div>
      </div>
    );
  }

  // Edit mode
  if (editing) {
    return (
      <div className={`flex ${isMine ? "justify-end" : "justify-start"} mb-1 px-3`}>
        <form
          onSubmit={(e) => { e.preventDefault(); editMessage(msg._id, editText); setEditing(false); }}
          className="flex gap-2 w-full max-w-[320px]"
        >
          <input
            autoFocus
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="flex-1 bg-base-200 border border-base-300/60 rounded-xl px-3 py-2 text-base-content text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button type="submit" className="px-3 py-2 bg-primary text-white text-xs rounded-xl hover:bg-primary/80 font-semibold active:scale-95">✓</button>
          <button type="button" onClick={() => setEditing(false)} className="px-3 py-2 bg-base-300 text-base-content/60 text-xs rounded-xl hover:bg-base-300/80 active:scale-95">✕</button>
        </form>
      </div>
    );
  }

  return (
    <>
      <div
        className={`flex flex-col ${isMine ? "items-end" : "items-start"} mb-0.5 px-3 group`}
        style={{ willChange: "transform" }}
      >
        {/* Sender name in group chats */}
        {!isMine && msg.senderId?.fullName && (
          <span className="text-[11px] text-primary font-semibold ml-12 mb-0.5">{msg.senderId.fullName}</span>
        )}

        <div className={`flex items-end gap-1 ${isMine ? "flex-row-reverse" : "flex-row"}`}>
          {/* Avatar (groups, received) */}
          {!isMine && msg.senderId?.profilePic && (
            <img
              src={msg.senderId.profilePic || "/avatar.png"}
              className="w-7 h-7 rounded-full object-cover flex-shrink-0 mb-1"
              alt=""
            />
          )}
          {isMine && <div className="w-1" />}

          {/* Bubble */}
          <div className="relative">
            <div
              className={`relative max-w-[min(300px,72vw)] sm:max-w-[min(360px,65vw)] ${
                isMine ? "bubble-sent" : "bubble-received"
              } px-3 py-2 animate-bubble-in`}
            >
              {/* Star indicator */}
              {isStarred && <StarIcon className="w-2.5 h-2.5 text-warning fill-warning absolute -top-1 -right-1" />}

              {/* Forwarded badge */}
              {msg.isForwarded && (
                <div className={`flex items-center gap-1 text-[10px] mb-1.5 opacity-60`}>
                  <ForwardIcon className="w-3 h-3" />
                  <span>Forwarded</span>
                </div>
              )}

              {/* Reply context */}
              {msg.replyTo && <ReplyPreview reply={msg.replyTo} isMine={isMine} />}

              {/* Image */}
              {msg.image && (
                <a href={msg.image} target="_blank" rel="noreferrer" className="block -mx-1 mb-1.5">
                  <img
                    src={msg.image}
                    alt="Shared"
                    className="rounded-xl max-h-[240px] w-full object-cover hover:opacity-90 active:opacity-80 transition-opacity"
                    loading="lazy"
                  />
                </a>
              )}

              {/* Document */}
              {msg.document && <DocCard doc={msg.document} isMine={isMine} />}

              {/* Audio */}
              {msg.audio && <AudioPlayer src={msg.audio} duration={msg.audioDuration} isMine={isMine} />}

              {/* Text */}
              {msg.text && (
                <p className={`text-[14px] leading-[1.45] break-words ${isMine ? "text-white" : "text-base-content"}`}>
                  {msg.text}
                </p>
              )}

              {/* Time + ticks */}
              <div className={`flex items-center gap-1 mt-0.5 ${isMine ? "justify-end" : "justify-start"}`}>
                {msg.isEdited && (
                  <span className={`text-[10px] italic ${isMine ? "text-white/40" : "text-base-content/30"}`}>edited</span>
                )}
                <span className={`text-[11px] ${isMine ? "text-white/50" : "text-base-content/35"}`}>{time}</span>
                <ReadTicks msg={msg} isMine={isMine} />
              </div>

              {/* Context menu trigger */}
              <button
                className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1 rounded-lg hover:bg-black/10"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Message options"
              >
                <MoreVerticalIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Context menu */}
            {menuOpen && (
              <div
                ref={menuRef}
                className={`absolute z-50 bg-base-200 border border-base-300/50 rounded-2xl shadow-float py-1 w-52 animate-scale-in ${
                  isMine ? "right-0 bottom-full mb-2" : "left-0 bottom-full mb-2"
                }`}
              >
                {/* Reply */}
                <button
                  onClick={() => { setReplyingTo(msg); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-base-content hover:bg-base-300/60 transition-colors"
                >
                  <ReplyIcon className="w-[15px] h-[15px]" />
                  <span className="text-[13px] font-medium">Reply</span>
                </button>

                {/* Copy (text only) */}
                {msg.text && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-base-content hover:bg-base-300/60 transition-colors"
                  >
                    <CopyIcon className="w-[15px] h-[15px]" />
                    <span className="text-[13px] font-medium">Copy</span>
                  </button>
                )}

                {/* Star */}
                <button
                  onClick={() => { starMessage(msg._id); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-base-content hover:bg-base-300/60 transition-colors"
                >
                  <StarIcon className="w-[15px] h-[15px] text-warning" />
                  <span className="text-[13px] font-medium">{isStarred ? "Unstar" : "Star"}</span>
                </button>

                {/* Edit (mine + text only) */}
                {isMine && msg.text && (
                  <button
                    onClick={() => { setEditText(msg.text); setEditing(true); setMenuOpen(false); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-base-content hover:bg-base-300/60 transition-colors"
                  >
                    <PencilIcon className="w-[15px] h-[15px]" />
                    <span className="text-[13px] font-medium">Edit</span>
                  </button>
                )}

                {/* Forward — opens contact picker */}
                <button
                  onClick={() => { setShowForward(true); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-base-content hover:bg-base-300/60 transition-colors"
                >
                  <ForwardIcon className="w-[15px] h-[15px]" />
                  <span className="text-[13px] font-medium">Forward</span>
                </button>

                <div className="h-px bg-base-300/60 mx-3 my-1" />

                {/* Delete for me */}
                <button
                  onClick={() => { deleteMessage(msg._id, false); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-error hover:bg-error/10 transition-colors"
                >
                  <TrashIcon className="w-[15px] h-[15px]" />
                  <span className="text-[13px] font-medium">Delete for me</span>
                </button>

                {/* Delete for everyone (sender only) */}
                {isMine && (
                  <button
                    onClick={() => { deleteMessage(msg._id, true); setMenuOpen(false); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-error hover:bg-error/10 transition-colors"
                  >
                    <TrashIcon className="w-[15px] h-[15px]" />
                    <span className="text-[13px] font-medium">Delete for everyone</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Reactions */}
        <div className={isMine ? "mr-2" : "ml-9"}>
          <ReactionsDisplay msg={msg} />
        </div>
      </div>

      {/* Forward modal */}
      {showForward && (
        <ForwardModal msg={msg} onClose={() => setShowForward(false)} />
      )}
    </>
  );
}
