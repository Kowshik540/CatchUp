import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import ChatHeader from "./ChatHeader";
import NoChatHistoryPlaceholder from "./NoChatHistoryPlaceholder";
import MessageInput from "./MessageInput";
import MessagesLoadingSkeleton from "./MessagesLoadingSkeleton";
import MessageBubble from "./MessageBubble";
import StarredMessagesView from "./StarredMessagesView";

function DateDivider({ date }) {
  const d = new Date(date);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const isYesterday = d.toDateString() === new Date(Date.now() - 86400000).toDateString();
  const label = isToday ? "Today" : isYesterday ? "Yesterday" : d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  return (
    <div className="flex items-center gap-2 my-3">
      <div className="flex-1 h-px bg-slate-700/60" />
      <span className="text-[10px] text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full">{label}</span>
      <div className="flex-1 h-px bg-slate-700/60" />
    </div>
  );
}

function ChatContainer() {
  const { selectedUser, selectedGroup, getMessages, getGroupMessages, messages, isMessagesLoading, subscribeToMessages, unsubscribeFromMessages, searchResults, clearSearch } = useChatStore();
  const messageEndRef = useRef(null);
  const [showStarred, setShowStarred] = useState(false);

  const conversationId = selectedUser?._id || selectedGroup?._id;

  useEffect(() => {
    if (!conversationId) return;
    if (selectedGroup) getGroupMessages(conversationId);
    else getMessages(conversationId);
    subscribeToMessages();
    return () => { unsubscribeFromMessages(); clearSearch(); };
  }, [conversationId]);

  useEffect(() => {
    if (messageEndRef.current && messages.length > 0) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Group messages by date for dividers
  const withDividers = [];
  let lastDate = null;
  messages.forEach((msg, i) => {
    const msgDate = new Date(msg.createdAt).toDateString();
    if (msgDate !== lastDate) {
      withDividers.push({ type: "divider", date: msg.createdAt, key: `div-${i}` });
      lastDate = msgDate;
    }
    withDividers.push({ type: "message", msg, key: msg._id });
  });

  if (showStarred) {
    return <StarredMessagesView onClose={() => setShowStarred(false)} />;
  }

  return (
    <div className="flex flex-col h-full relative">
      <ChatHeader />

      <div className="flex-1 overflow-y-auto px-4 py-3" style={{ backgroundImage: "radial-gradient(circle at 20% 80%, rgba(6,182,212,0.03) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(139,92,246,0.03) 0%, transparent 50%)" }}>
        {isMessagesLoading ? (
          <MessagesLoadingSkeleton />
        ) : messages.length === 0 ? (
          <NoChatHistoryPlaceholder name={selectedUser?.fullName || selectedGroup?.name} />
        ) : (
          <div className="max-w-3xl mx-auto">
            {/* Search results overlay */}
            {searchResults.length > 0 && (
              <div className="mb-4 p-3 bg-slate-800/80 border border-slate-700/50 rounded-xl">
                <p className="text-xs text-slate-400 mb-2">Search results:</p>
                {searchResults.map((r) => (
                  <div key={r._id} className="text-xs text-slate-300 py-1 border-b border-slate-700/40 last:border-0">
                    <span className="text-slate-500">{r.senderId?.fullName}: </span>
                    {r.text}
                  </div>
                ))}
              </div>
            )}

            {withDividers.map((item) =>
              item.type === "divider" ? (
                <DateDivider key={item.key} date={item.date} />
              ) : (
                <MessageBubble key={item.key} msg={item.msg} />
              )
            )}
            <div ref={messageEndRef} />
          </div>
        )}
      </div>

      <MessageInput />
    </div>
  );
}

export default ChatContainer;
