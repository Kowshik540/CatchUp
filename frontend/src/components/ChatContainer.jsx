import { useEffect, useRef } from "react";
import { useChatStore } from "../store/useChatStore";
import ChatHeader from "./ChatHeader";
import NoChatHistoryPlaceholder from "./NoChatHistoryPlaceholder";
import MessageInput from "./MessageInput";
import MessagesLoadingSkeleton from "./MessagesLoadingSkeleton";
import MessageBubble from "./MessageBubble";

function DateDivider({ date }) {
  const d = new Date(date);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const isYesterday = d.toDateString() === new Date(Date.now() - 86400000).toDateString();
  const label = isToday
    ? "Today"
    : isYesterday
    ? "Yesterday"
    : d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });

  return (
    <div className="flex items-center gap-3 my-4 px-2">
      <div className="flex-1 h-px bg-base-300/40" />
      <span className="text-base-content/40 text-[10px] font-medium bg-base-200/60 px-3 py-1 rounded-full border border-base-300/30">
        {label}
      </span>
      <div className="flex-1 h-px bg-base-300/40" />
    </div>
  );
}

export default function ChatContainer({ onBack }) {
  const {
    selectedUser,
    selectedGroup,
    getMessages,
    getGroupMessages,
    messages,
    isMessagesLoading,
    subscribeToMessages,
    unsubscribeFromMessages,
    searchResults,
    clearSearch,
  } = useChatStore();

  const messageEndRef = useRef(null);
  const conversationId = selectedUser?._id || selectedGroup?._id;

  useEffect(() => {
    if (!conversationId) return;
    if (selectedGroup) getGroupMessages(conversationId);
    else getMessages(conversationId);
    subscribeToMessages();
    return () => {
      unsubscribeFromMessages();
      clearSearch();
    };
  }, [conversationId]);

  useEffect(() => {
    if (messageEndRef.current && messages.length > 0) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Build items array with date dividers
  const withDividers = [];
  let lastDate = null;
  messages.forEach((msg, i) => {
    const dateStr = new Date(msg.createdAt).toDateString();
    if (dateStr !== lastDate) {
      withDividers.push({ type: "divider", date: msg.createdAt, key: `div-${i}` });
      lastDate = dateStr;
    }
    withDividers.push({ type: "message", msg, key: msg._id || `opt-${i}` });
  });

  return (
    <div className="flex flex-col h-full">
      <ChatHeader onBack={onBack} />

      {/* Search results banner */}
      {searchResults.length > 0 && (
        <div className="px-4 py-2 bg-primary/10 border-b border-primary/20 flex items-center gap-2 flex-shrink-0">
          <span className="text-primary text-xs font-medium">
            {searchResults.length} result{searchResults.length !== 1 ? "s" : ""}
          </span>
          <div className="flex-1 overflow-x-auto flex gap-2">
            {searchResults.map((r) => (
              <span key={r._id} className="text-xs text-base-content/70 bg-base-200 px-2 py-0.5 rounded-lg whitespace-nowrap">
                {r.text?.slice(0, 40)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4">
        {isMessagesLoading ? (
          <MessagesLoadingSkeleton />
        ) : messages.length === 0 ? (
          <NoChatHistoryPlaceholder name={selectedUser?.fullName || selectedGroup?.name} />
        ) : (
          <div className="max-w-3xl mx-auto">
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
