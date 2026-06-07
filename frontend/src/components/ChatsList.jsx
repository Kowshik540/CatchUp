import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";
import NoChatsFound from "./NoChatsFound";
import { SearchIcon } from "lucide-react";

function formatTime(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }
  if (Math.floor((now - d) / 86400000) === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function ChatsList({ onSelect }) {
  const { getChatPartners, chats, isChatsLoading, setSelectedUser, selectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const [search, setSearch] = useState("");

  useEffect(() => { getChatPartners(); }, [getChatPartners]);

  if (isChatsLoading) return <UsersLoadingSkeleton />;

  const filtered = chats.filter((c) =>
    c.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const lastMsgPreview = (chat) => {
    if (!chat.lastMessage) return "No messages yet";
    const m = chat.lastMessage;
    if (m.deletedForEveryone) return "🚫 Message deleted";
    if (m.audio) return "🎤 Voice note";
    if (m.image) return "📷 Photo";
    if (m.document) return `📎 ${m.document.name || "File"}`;
    return m.text || "";
  };

  return (
    <div className="space-y-1">
      {/* Search bar */}
      <div className="relative mb-3">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-base-content/30" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search chats..."
          className="w-full bg-base-200/60 border border-base-300/40 rounded-xl py-2 pl-8.5 pr-3 text-base-content text-xs placeholder-base-content/30 focus:outline-none focus:ring-1 focus:ring-primary/50"
        />
      </div>

      {filtered.length === 0 ? (
        chats.length === 0 ? <NoChatsFound /> : (
          <p className="text-center text-base-content/40 text-sm py-6">No chats match</p>
        )
      ) : (
        filtered.map((chat) => {
          const isSelected = selectedUser?._id === chat._id;
          const isOnline = onlineUsers.includes(chat._id);
          const preview = lastMsgPreview(chat);

          return (
            <button
              key={chat._id}
              onClick={() => { setSelectedUser(chat); onSelect?.(); }}
              className={`sidebar-item ${isSelected ? "sidebar-item-active" : ""}`}
            >
              {/* Avatar */}
              <div className={`avatar flex-shrink-0 ${isOnline ? "online" : "offline"}`}>
                <div className="w-11 h-11 rounded-full overflow-hidden">
                  <img src={chat.profilePic || "/avatar.png"} alt={chat.fullName} className="w-full h-full object-cover" />
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium truncate ${isSelected ? "text-primary" : "text-base-content"}`}>
                    {chat.fullName}
                  </span>
                  {chat.lastMessage && (
                    <span className="text-base-content/35 text-[10px] flex-shrink-0 ml-1">
                      {formatTime(chat.lastMessage.createdAt)}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-base-content/45 text-xs truncate">{preview}</p>
                  {chat.unreadCount > 0 && (
                    <span className="badge-unread ml-1">{chat.unreadCount > 99 ? "99+" : chat.unreadCount}</span>
                  )}
                </div>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
}
