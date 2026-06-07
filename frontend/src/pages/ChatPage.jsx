/**
 * ChatPage — WhatsApp-style responsive layout
 *
 * Mobile (<768px): Full-screen with bottom navigation
 * Desktop (≥768px): Two-panel WhatsApp Web layout
 */
import { useEffect, useState, useCallback } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import Sidebar from "../components/Sidebar";
import ChatContainer from "../components/ChatContainer";
import NoConversationPlaceholder from "../components/NoConversationPlaceholder";
import MobileBottomNav from "../components/MobileBottomNav";
import StatusPage from "../components/StatusView";
import ContactList from "../components/ContactList";
import GroupsList from "../components/GroupsList";
import UsersLoadingSkeleton from "../components/UsersLoadingSkeleton";
import { SearchIcon, MessageCircleIcon } from "lucide-react";

const WALLPAPER_MAP = {
  default: "chat-wallpaper-default",
  dots: "chat-wallpaper-default",
  gradient_teal: "bg-gradient-to-br from-[#0d1f2d] via-[#0f2a35] to-[#0d1f2d]",
  gradient_purple: "bg-gradient-to-br from-[#1a0a2e] via-[#16213e] to-[#1a0a2e]",
  gradient_blue: "bg-gradient-to-br from-[#0a1628] via-[#0d2137] to-[#0a1628]",
  gradient_rose: "bg-gradient-to-br from-[#2a0a1a] via-[#1e1020] to-[#2a0a1a]",
};

function getChatBgClass() {
  const wp = localStorage.getItem("catchup_wallpaper") || "default";
  return WALLPAPER_MAP[wp] || "chat-wallpaper-default";
}

export default function ChatPage() {
  const {
    selectedUser, selectedGroup,
    subscribeToContactEvents, unsubscribeFromContactEvents,
    getPendingRequests, getContacts, getGroups, getChatPartners,
  } = useChatStore();
  const { socket } = useAuthStore();

  const [mobileTab, setMobileTab] = useState("chats");
  const [showChat, setShowChat] = useState(false);
  const hasConversation = !!(selectedUser || selectedGroup);

  useEffect(() => {
    if (hasConversation) setShowChat(true);
  }, [hasConversation]);

  const handleBack = useCallback(() => {
    setShowChat(false);
  }, []);

  useEffect(() => {
    if (!socket) return;
    subscribeToContactEvents();
    getPendingRequests();
    getContacts();
    getGroups();
    getChatPartners();
    return () => unsubscribeFromContactEvents();
  }, [socket]);

  const chatBg = getChatBgClass();

  return (
    <div className="h-[100dvh] w-screen overflow-hidden bg-base-100 flex flex-col">
      {/* ── Mobile layout ─────────────────────────────────────────── */}
      <div className="flex-1 overflow-hidden relative md:hidden">
        {showChat && hasConversation ? (
          <div className={`absolute inset-0 z-10 flex flex-col ${chatBg} animate-slide-in-right`}>
            <ChatContainer onBack={handleBack} />
          </div>
        ) : (
          <div className="h-full flex flex-col">
            {mobileTab === "chats" && (
              <MobileChatPanel onSelectConversation={() => setShowChat(true)} />
            )}
            {mobileTab === "status" && (
              <div className="flex-1 overflow-y-auto">
                <MobilePanelHeader title="Updates" />
                <div className="p-4"><StatusPage /></div>
              </div>
            )}
            {mobileTab === "contacts" && (
              <div className="flex-1 overflow-y-auto">
                <MobilePanelHeader title="Contacts" />
                <div className="p-3"><ContactList onSelect={() => setShowChat(true)} /></div>
              </div>
            )}
            {mobileTab === "groups" && (
              <div className="flex-1 overflow-y-auto">
                <MobilePanelHeader title="Groups" />
                <div className="p-3"><GroupsList onSelect={() => setShowChat(true)} /></div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Mobile bottom nav ─────────────────────────────────────── */}
      {!showChat && (
        <div className="md:hidden flex-shrink-0">
          <MobileBottomNav activeTab={mobileTab} onChange={setMobileTab} />
        </div>
      )}

      {/* ── Desktop two-panel layout ──────────────────────────────── */}
      <div className="hidden md:flex flex-1 overflow-hidden">
        <div className="flex-shrink-0 w-[380px] lg:w-[420px] xl:w-[460px] border-r border-base-300/30 flex flex-col h-full">
          <Sidebar onSelectConversation={() => {}} />
        </div>
        <div className={`flex-1 flex flex-col h-full overflow-hidden ${chatBg}`}>
          {hasConversation ? (
            <ChatContainer onBack={() => {}} />
          ) : (
            <NoConversationPlaceholder />
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Sub-components ──────────────────────────────────────────────────── */

function MobilePanelHeader({ title }) {
  return (
    <div className="px-5 pt-safe bg-base-100 border-b border-base-300/20 flex-shrink-0">
      <div className="py-4">
        <h1 className="text-xl font-bold text-base-content">{title}</h1>
      </div>
    </div>
  );
}

function MobileChatPanel({ onSelectConversation }) {
  const { chats, isChatsLoading, getChatPartners, setSelectedUser } = useChatStore();
  const { onlineUsers, authUser } = useAuthStore();
  const [search, setSearch] = useState("");

  useEffect(() => { getChatPartners(); }, []);

  const filtered = chats.filter((c) =>
    c.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  function formatTime(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const now = new Date();
    if (d.toDateString() === now.toDateString())
      return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    if (Math.floor((now - d) / 86400000) === 1) return "Yesterday";
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  const msgPreview = (c) => {
    const m = c.lastMessage;
    if (!m) return "";
    if (m.deletedForEveryone) return "This message was deleted";
    if (m.audio) return "🎤 Voice note";
    if (m.image) return "📷 Photo";
    if (m.document) return `📎 ${m.document.name || "Document"}`;
    return m.text || "";
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-safe bg-base-100 flex-shrink-0">
        <div className="py-4 flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
            <img
              src={authUser?.profilePic || "/avatar.png"}
              className="w-full h-full rounded-full object-cover"
              alt=""
            />
          </div>
          <h1 className="text-xl font-bold text-base-content">CatchUp</h1>
        </div>
      </div>

      {/* Search bar */}
      <div className="px-4 pb-3 flex-shrink-0">
        <div className="relative">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/30" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search or start new chat"
            className="w-full bg-base-200/80 rounded-full py-2.5 pl-10 pr-4 text-sm text-base-content placeholder-base-content/30 focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all"
          />
        </div>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto">
        {isChatsLoading ? (
          <UsersLoadingSkeleton />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-base-content/30 select-none">
            <MessageCircleIcon className="w-14 h-14 mb-4 opacity-15" strokeWidth={1.5} />
            <p className="text-sm font-medium">No conversations yet</p>
            <p className="text-xs mt-1 opacity-70">Go to Contacts to start chatting</p>
          </div>
        ) : (
          <div>
            {filtered.map((chat) => {
              const isOnline = onlineUsers.includes(chat._id);
              const preview = msgPreview(chat);
              return (
                <button
                  key={chat._id}
                  onClick={() => { setSelectedUser(chat); onSelectConversation?.(); }}
                  className="chat-item w-full"
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={chat.profilePic || "/avatar.png"}
                      className="w-12 h-12 rounded-full object-cover"
                      alt={chat.fullName}
                    />
                    {isOnline && (
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-primary rounded-full border-2 border-base-100" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 border-b border-base-300/15 pb-3">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-base-content font-medium text-[15px] truncate">{chat.fullName}</span>
                      <span className={`text-[12px] flex-shrink-0 ml-2 ${chat.unreadCount > 0 ? "text-primary font-semibold" : "text-base-content/35"}`}>
                        {chat.lastMessage ? formatTime(chat.lastMessage.createdAt) : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-base-content/45 text-[13px] truncate flex-1">{preview}</p>
                      {chat.unreadCount > 0 && (
                        <span className="badge-unread ml-2 flex-shrink-0">{chat.unreadCount > 99 ? "99+" : chat.unreadCount}</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
