/**
 * Sidebar — Desktop WhatsApp Web style
 * Full-height left panel with profile, search, and chat/contact tabs
 */
import { useState } from "react";
import { Link } from "react-router";
import {
  MessageCircleIcon, UsersIcon, UserIcon, CircleIcon,
  SettingsIcon, SunIcon, MoonIcon, LayoutDashboardIcon,
  BotIcon, PencilIcon, SearchIcon,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import ChatsList from "./ChatsList";
import ContactList from "./ContactList";
import GroupsList from "./GroupsList";
import StatusPage from "./StatusView";

const TABS = [
  { id: "chats", icon: MessageCircleIcon, label: "Chats" },
  { id: "groups", icon: UsersIcon, label: "Groups" },
  { id: "contacts", icon: UserIcon, label: "Contacts" },
  { id: "status", icon: CircleIcon, label: "Updates" },
];

export default function Sidebar({ onSelectConversation }) {
  const { activeTab, setActiveTab, pendingRequestsCount } = useChatStore();
  const { authUser, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [showNewChat, setShowNewChat] = useState(false);

  return (
    <div className="flex flex-col h-full bg-base-100">
      {/* ── Top header — profile row ──────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 bg-base-200/60 border-b border-base-300/30 flex-shrink-0">
        <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
          <img
            src={authUser?.profilePic || "/avatar.png"}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-base-300/50"
            alt="Profile"
          />
        </Link>

        <div className="flex items-center gap-0.5">
          {/* AI button */}
          <Link to="/landing" className="btn-icon-sm" title="AI Assistant">
            <BotIcon className="w-[18px] h-[18px]" />
          </Link>

          {/* Workspace */}
          <Link to="/workspaces" className="btn-icon-sm" title="Workspaces">
            <LayoutDashboardIcon className="w-[18px] h-[18px]" />
          </Link>

          {/* Theme toggle */}
          <button onClick={toggleTheme} className="btn-icon-sm" title="Toggle theme">
            {theme === "catchup_dark"
              ? <SunIcon className="w-[18px] h-[18px]" />
              : <MoonIcon className="w-[18px] h-[18px]" />}
          </button>

          {/* Settings */}
          <Link to="/settings" className="btn-icon-sm" title="Settings">
            <SettingsIcon className="w-[18px] h-[18px]" />
          </Link>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────── */}
      <div className="flex border-b border-base-300/30 bg-base-100 flex-shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-3 text-[11px] font-semibold uppercase tracking-wide transition-all duration-150 relative border-b-2 ${
              activeTab === tab.id
                ? "text-primary border-primary"
                : "text-base-content/40 border-transparent hover:text-base-content/70"
            }`}
          >
            <tab.icon className="w-[18px] h-[18px]" />
            {tab.label}
            {tab.id === "contacts" && pendingRequestsCount > 0 && (
              <span className="absolute top-2 right-3 min-w-[14px] h-[14px] bg-error text-white text-[8px] font-bold rounded-full flex items-center justify-center px-0.5 leading-none">
                {pendingRequestsCount > 9 ? "9+" : pendingRequestsCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Content area ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "chats" && <DesktopChatsList onSelect={onSelectConversation} />}
        {activeTab === "groups" && <div className="p-3"><GroupsList onSelect={onSelectConversation} /></div>}
        {activeTab === "contacts" && <ContactList onSelect={onSelectConversation} />}
        {activeTab === "status" && <div className="p-4"><StatusPage /></div>}
      </div>
    </div>
  );
}

/* ── Desktop chat list (with search inside) ───────────────────────────── */
function DesktopChatsList({ onSelect }) {
  const { getChatPartners, chats, isChatsLoading, setSelectedUser, selectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const [search, setSearch] = useState("");

  useState(() => { getChatPartners(); }, []);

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
    if (!m) return "No messages yet";
    if (m.deletedForEveryone) return "🚫 This message was deleted";
    if (m.audio) return "🎤 Voice note";
    if (m.image) return "📷 Photo";
    if (m.document) return `📎 ${m.document.name || "Document"}`;
    return m.text || "";
  };

  return (
    <div>
      {/* Search */}
      <div className="px-3 py-2 flex-shrink-0">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-[15px] h-[15px] text-base-content/30" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search or start new chat"
            className="w-full bg-base-200/70 rounded-lg py-2 pl-9 pr-3 text-sm text-base-content placeholder-base-content/30 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all"
          />
        </div>
      </div>

      {/* List */}
      {isChatsLoading ? (
        <DesktopChatSkeleton />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center px-6">
          <MessageCircleIcon className="w-10 h-10 text-base-content/15 mb-3" />
          <p className="text-base-content/50 text-sm font-medium">No conversations</p>
          <p className="text-base-content/30 text-xs mt-1">Add contacts to start chatting</p>
        </div>
      ) : (
        <div>
          {filtered.map((chat) => {
            const isSelected = selectedUser?._id === chat._id;
            const isOnline = onlineUsers.includes(chat._id);
            const preview = msgPreview(chat);

            return (
              <button
                key={chat._id}
                onClick={() => { setSelectedUser(chat); onSelect?.(); }}
                className={`chat-item group ${isSelected ? "bg-base-300/60 border-l-2 border-l-primary" : "border-l-2 border-l-transparent"}`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <img
                    src={chat.profilePic || "/avatar.png"}
                    className="w-12 h-12 rounded-full object-cover"
                    alt={chat.fullName}
                  />
                  {isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-base-100" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 border-b border-base-300/20 pb-1 group-last:border-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-base-content font-medium text-[14px] truncate">{chat.fullName}</span>
                    <span className={`text-[11px] flex-shrink-0 ml-2 ${chat.unreadCount > 0 ? "text-primary font-semibold" : "text-base-content/40"}`}>
                      {chat.lastMessage ? formatTime(chat.lastMessage.createdAt) : ""}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-base-content/50 text-[12px] truncate flex-1 pr-2">{preview}</p>
                    {chat.unreadCount > 0 && (
                      <span className="badge-unread flex-shrink-0">{chat.unreadCount > 99 ? "99+" : chat.unreadCount}</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DesktopChatSkeleton() {
  return (
    <div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <div className="w-12 h-12 rounded-full skeleton flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex justify-between">
              <div className="h-3.5 skeleton rounded-full w-28" />
              <div className="h-3 skeleton rounded-full w-8" />
            </div>
            <div className="h-3 skeleton rounded-full w-40" />
          </div>
        </div>
      ))}
    </div>
  );
}
