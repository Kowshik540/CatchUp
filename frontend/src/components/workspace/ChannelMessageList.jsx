import { useEffect, useRef, useCallback } from "react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";
import {
  TrashIcon, MoreVerticalIcon, SmileIcon, MessageSquareIcon,
  PlayIcon, PauseIcon, DownloadIcon, ForwardIcon,
} from "lucide-react";
import { useState } from "react";
import MessagesLoadingSkeleton from "../MessagesLoadingSkeleton";

const QUICK_EMOJIS = ["❤️","😂","👍","😮","😢","🙏"];

function DateDivider({ date }) {
  const d = new Date(date);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const label = isToday ? "Today" : d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  return (
    <div className="flex items-center gap-3 my-4 px-2">
      <div className="flex-1 h-px bg-base-300/40" />
      <span className="text-[10px] text-base-content/40 font-medium bg-base-200/60 px-3 py-1 rounded-full border border-base-300/30">{label}</span>
      <div className="flex-1 h-px bg-base-300/40" />
    </div>
  );
}

function ChannelMsgBubble({ msg }) {
  const { authUser } = useAuthStore();
  const { reactToMessage, deleteMessage, openThread } = useWorkspaceStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showReact, setShowReact] = useState(false);
  const menuRef = useRef(null);

  const isMine = msg.senderId?._id === authUser._id || msg.senderId === authUser._id;

  useEffect(() => {
    const h = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) { setShowMenu(false); setShowReact(false); } };
    if (showMenu || showReact) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [showMenu, showReact]);

  if (msg.deletedForEveryone) {
    return (
      <div className="flex items-center gap-3 px-4 py-1 group">
        <div className="w-8 h-8 flex-shrink-0" />
        <p className="text-base-content/30 text-sm italic">🚫 Message deleted</p>
      </div>
    );
  }

  const reactions = msg.reactions || [];
  const counts = {};
  reactions.forEach(({ emoji }) => { counts[emoji] = (counts[emoji] || 0) + 1; });
  const myReaction = reactions.find((r) => r.userId === authUser._id || r.userId?._id === authUser._id)?.emoji;

  const timeStr = new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  const dateStr = new Date(msg.createdAt).toLocaleDateString();

  return (
    <div className="flex items-start gap-3 px-4 py-1 hover:bg-base-300/10 group transition-colors rounded-lg mx-2">
      {/* Avatar */}
      <div className="w-9 h-9 rounded-full overflow-hidden bg-base-300 flex-shrink-0 mt-0.5">
        <img
          src={msg.senderId?.profilePic || "/avatar.png"}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        {/* Sender + time */}
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-base-content font-semibold text-sm">{msg.senderId?.fullName || "User"}</span>
          <span className="text-base-content/30 text-[10px]" title={dateStr}>{timeStr}</span>
          {msg.isEdited && <span className="text-base-content/25 text-[9px] italic">(edited)</span>}
          {msg.isForwarded && <span className="text-base-content/30 text-[9px] flex items-center gap-0.5"><ForwardIcon className="w-2.5 h-2.5" /> fwd</span>}
        </div>

        {/* Reply context */}
        {msg.replyTo && (
          <div className="mb-1.5 pl-2 border-l-2 border-base-300/60">
            <p className="text-base-content/40 text-xs truncate">
              {msg.replyTo.text || (msg.replyTo.image ? "📷 Photo" : "📎 File")}
            </p>
          </div>
        )}

        {/* Content */}
        {msg.image && (
          <a href={msg.image} target="_blank" rel="noreferrer" className="block mb-1">
            <img src={msg.image} alt="" className="rounded-xl max-h-64 max-w-sm object-cover hover:opacity-90 transition-opacity" loading="lazy" />
          </a>
        )}
        {msg.document && (
          <a href={msg.document.url} target="_blank" rel="noreferrer" download={msg.document.name}
            className="inline-flex items-center gap-2 bg-base-300/40 rounded-xl px-3 py-2 text-xs mb-1 hover:bg-base-300/60 transition-colors">
            <DownloadIcon className="w-3.5 h-3.5 text-primary" />
            <span className="text-base-content/70 truncate max-w-[200px]">{msg.document.name}</span>
          </a>
        )}
        {msg.text && (
          <p className="text-base-content text-sm leading-relaxed break-words whitespace-pre-wrap">{msg.text}</p>
        )}

        {/* Reactions */}
        {Object.keys(counts).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {Object.entries(counts).map(([emoji, count]) => (
              <button
                key={emoji}
                onClick={() => reactToMessage(msg._id, emoji)}
                className={`text-xs px-2 py-0.5 rounded-full border transition-all ${myReaction === emoji ? "bg-primary/20 border-primary/40 text-primary" : "bg-base-200/60 border-base-300/40 text-base-content/70 hover:bg-base-300/50"}`}
              >
                {emoji} {count > 1 && count}
              </button>
            ))}
          </div>
        )}

        {/* Thread replies count */}
        {msg.replyCount > 0 && (
          <button
            onClick={() => openThread(msg._id)}
            className="mt-1.5 flex items-center gap-1.5 text-primary text-xs hover:underline"
          >
            <MessageSquareIcon className="w-3.5 h-3.5" />
            {msg.replyCount} {msg.replyCount === 1 ? "reply" : "replies"}
          </button>
        )}
      </div>

      {/* Hover actions */}
      <div ref={menuRef} className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 relative">
        {/* Emoji react */}
        <div className="relative">
          <button
            onClick={() => setShowReact((v) => !v)}
            className="btn-ghost-sm !p-1.5"
            title="React"
          >
            <SmileIcon className="w-4 h-4" />
          </button>
          {showReact && (
            <div className="absolute right-0 bottom-8 bg-base-200 border border-base-300/60 rounded-2xl p-2 flex gap-1 shadow-glass z-20 animate-fade-in">
              {QUICK_EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => { reactToMessage(msg._id, e); setShowReact(false); }}
                  className="text-xl hover:scale-125 transition-transform"
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Thread */}
        <button onClick={() => openThread(msg._id)} className="btn-ghost-sm !p-1.5" title="Reply in thread">
          <MessageSquareIcon className="w-4 h-4" />
        </button>

        {/* Delete */}
        {isMine && (
          <button onClick={() => deleteMessage(msg._id)} className="btn-ghost-sm !p-1.5 hover:text-error" title="Delete">
            <TrashIcon className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function ChannelMessageList() {
  const { messages, isMessagesLoading, loadMoreMessages, hasMoreMessages } = useWorkspaceStore();
  const containerRef = useRef(null);
  const bottomRef = useRef(null);
  const [scrolledUp, setScrolledUp] = useState(false);

  useEffect(() => {
    if (!scrolledUp && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const atTop = el.scrollTop < 100;
    if (atTop && hasMoreMessages && !isMessagesLoading) loadMoreMessages();
    setScrolledUp(el.scrollHeight - el.scrollTop - el.clientHeight > 200);
  }, [hasMoreMessages, isMessagesLoading]);

  // Group by date
  const withDividers = [];
  let lastDate = null;
  messages.forEach((msg, i) => {
    const d = new Date(msg.createdAt).toDateString();
    if (d !== lastDate) {
      withDividers.push({ type: "divider", date: msg.createdAt, key: `d-${i}` });
      lastDate = d;
    }
    withDividers.push({ type: "msg", msg, key: msg._id || `opt-${i}` });
  });

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto py-4"
      onScroll={handleScroll}
    >
      {isMessagesLoading && messages.length === 0 && <MessagesLoadingSkeleton />}

      {hasMoreMessages && messages.length > 0 && (
        <div className="flex justify-center py-2">
          <button onClick={loadMoreMessages} className="text-xs text-primary hover:underline">Load older messages</button>
        </div>
      )}

      {messages.length === 0 && !isMessagesLoading && (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <MessageSquareIcon className="w-7 h-7 text-primary" />
          </div>
          <p className="text-base-content font-semibold mb-1">No messages yet</p>
          <p className="text-base-content/40 text-sm">Be the first to say something!</p>
        </div>
      )}

      {withDividers.map((item) =>
        item.type === "divider" ? (
          <DateDivider key={item.key} date={item.date} />
        ) : (
          <ChannelMsgBubble key={item.key} msg={item.msg} />
        )
      )}

      <div ref={bottomRef} />
    </div>
  );
}
