import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";
import NoChatsFound from "./NoChatsFound";
import { SearchIcon } from "lucide-react";

function formatTime(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }
  const diffDays = Math.floor((now - date) / 86400000);
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString();
}

function ChatsList() {
  const { getChatPartners, chats, isChatsLoading, setSelectedUser, selectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const [search, setSearch] = useState("");

  useEffect(() => {
    getChatPartners();
  }, [getChatPartners]);

  if (isChatsLoading) return <UsersLoadingSkeleton />;
  if (chats.length === 0) return <NoChatsFound />;

  const filtered = chats.filter((c) =>
    c.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-1">
      {/* Search bar */}
      <div className="relative mb-2">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search chats..."
          className="w-full bg-slate-800/50 border border-slate-700/50 rounded-lg py-2 pl-9 pr-3 text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-slate-500 text-sm text-center py-4">No chats match your search</p>
      ) : (
        filtered.map((chat) => (
          <button
            key={chat._id}
            onClick={() => setSelectedUser(chat)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
              selectedUser?._id === chat._id
                ? "bg-cyan-500/20 border border-cyan-500/30"
                : "hover:bg-slate-700/40"
            }`}
          >
            {/* Avatar */}
            <div
              className={`avatar flex-shrink-0 ${
                onlineUsers.includes(chat._id) ? "online" : "offline"
              }`}
            >
              <div className="w-11 h-11 rounded-full overflow-hidden">
                <img
                  src={chat.profilePic || "/avatar.png"}
                  alt={chat.fullName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-slate-200 font-medium text-sm truncate">
                  {chat.fullName}
                </span>
                {chat.lastMessage && (
                  <span className="text-slate-500 text-[10px] flex-shrink-0 ml-1">
                    {formatTime(chat.lastMessage.createdAt)}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-0.5">
                <p className="text-slate-500 text-xs truncate">
                  {chat.lastMessage
                    ? chat.lastMessage.image && !chat.lastMessage.text
                      ? "📷 Photo"
                      : chat.lastMessage.text || ""
                    : "No messages yet"}
                </p>
                {chat.unreadCount > 0 && (
                  <span className="flex-shrink-0 ml-1 bg-cyan-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {chat.unreadCount > 99 ? "99+" : chat.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))
      )}
    </div>
  );
}

export default ChatsList;
