import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import Sidebar from "../components/Sidebar";
import ChatContainer from "../components/ChatContainer";
import NoConversationPlaceholder from "../components/NoConversationPlaceholder";

function getChatBgClass() {
  const wp = localStorage.getItem("catchup_wallpaper") || "default";
  const map = {
    default: "bg-base-100",
    subtle: "bg-base-100 chat-bg-pattern",
    gradient_blue: "bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900",
    gradient_purple: "bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900",
    gradient_teal: "bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900",
    gradient_rose: "bg-gradient-to-br from-slate-900 via-rose-950 to-slate-900",
  };
  return map[wp] || "bg-base-100";
}

export default function ChatPage() {
  const {
    selectedUser,
    selectedGroup,
    subscribeToContactEvents,
    unsubscribeFromContactEvents,
    getPendingRequests,
    getContacts,
    getGroups,
  } = useChatStore();
  const { socket } = useAuthStore();

  // Mobile: show chat panel when conversation selected
  const [showMobileChat, setShowMobileChat] = useState(false);
  const hasConversation = !!(selectedUser || selectedGroup);

  useEffect(() => {
    if (hasConversation) setShowMobileChat(true);
  }, [hasConversation]);

  useEffect(() => {
    if (!socket) return;
    subscribeToContactEvents();
    getPendingRequests();
    getContacts();
    getGroups();
    return () => unsubscribeFromContactEvents();
  }, [socket]);

  const chatBg = getChatBgClass();

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-base-100">
      {/* ── Sidebar ──────────────────────────────────────────────────── */}
      <div
        className={`
          flex-shrink-0 flex flex-col h-full border-r border-base-300/50
          bg-base-100
          w-full md:w-80 lg:w-[340px]
          ${showMobileChat ? "hidden md:flex" : "flex"}
        `}
      >
        <Sidebar onSelectConversation={() => setShowMobileChat(true)} />
      </div>

      {/* ── Chat area ─────────────────────────────────────────────────── */}
      <div
        className={`
          flex-1 flex flex-col h-full overflow-hidden
          ${chatBg}
          ${showMobileChat ? "flex" : "hidden md:flex"}
        `}
      >
        {hasConversation ? (
          <ChatContainer onBack={() => { setShowMobileChat(false); }} />
        ) : (
          <NoConversationPlaceholder />
        )}
      </div>
    </div>
  );
}
