/**
 * ChatContainer — message list area
 */
import { useEffect, useRef } from "react";
import { useChatStore } from "../store/useChatStore";
import ChatHeader from "./ChatHeader";
import NoChatHistoryPlaceholder from "./NoChatHistoryPlaceholder";
import MessageInput from "./MessageInput";
import MessagesLoadingSkeleton from "./MessagesLoadingSkeleton";
import MessageBubble from "./MessageBubble";

function DateChip({ date }) {
  const d = new Date(date);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const isYesterday = d.toDateString() === new Date(Date.now() - 86400000).toDateString();
  const label = isToday ? "Today"
    : isYesterday ? "Yesterday"
    : d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });

  return (
    <div className="flex justify-center my-4">
      <span className="text-[11px] text-base-content/50 font-medium bg-base-200/70 backdrop-blur-sm px-3 py-1 rounded-full border border-base-300/30 shadow-sm">
        {label}
      </span>
    </div>
  );
}

export default function ChatContainer({ onBack }) {
  const {
    selectedUser, selectedGroup,
    getMessages, getGroupMessages,
    messages, isMessagesLoading,
    subscribeToMessages, unsubscribeFromMessages,
    searchResults, clearSearch,
  } = useChatStore();

  const messageEndRef = useRef(null);
  const containerRef = useRef(null);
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

  // Build list with date chips
  const items = [];
  let lastDate = null;
  messages.forEach((msg, i) => {
    const dateStr = new Date(msg.createdAt).toDateString();
    if (dateStr !== lastDate) {
      items.push({ type: "date", date: msg.createdAt, key: `d-${i}` });
      lastDate = dateStr;
    }
    items.push({ type: "msg", msg, key: msg._id || `opt-${i}` });
  });

  return (
    <div className="flex flex-col h-full">
      <ChatHeader onBack={onBack} />

      {/* Search results overlay */}
      {searchResults.length > 0 && (
        <div className="px-4 py-2 bg-primary/8 border-b border-primary/15 flex items-center gap-2 flex-shrink-0 animate-slide-down">
          <span className="text-primary text-[11px] font-semibold whitespace-nowrap">{searchResults.length} result{searchResults.length !== 1 ? "s" : ""}</span>
          <div className="flex-1 overflow-x-auto flex gap-1.5 pb-0.5">
            {searchResults.slice(0, 4).map((r) => (
              <span key={r._id} className="text-[11px] text-base-content/60 bg-base-200/80 px-2.5 py-0.5 rounded-full whitespace-nowrap border border-base-300/40 flex-shrink-0">
                {r.text?.slice(0, 35)}{r.text?.length > 35 ? "…" : ""}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto py-2 chat-wallpaper-default"
      >
        {isMessagesLoading ? (
          <MessagesLoadingSkeleton />
        ) : messages.length === 0 ? (
          <NoChatHistoryPlaceholder name={selectedUser?.fullName || selectedGroup?.name} />
        ) : (
          <>
            {items.map((item) =>
              item.type === "date" ? (
                <DateChip key={item.key} date={item.date} />
              ) : (
                <MessageBubble key={item.key} msg={item.msg} />
              )
            )}
            <div ref={messageEndRef} className="h-2" />
          </>
        )}
      </div>

      <MessageInput />
    </div>
  );
}
