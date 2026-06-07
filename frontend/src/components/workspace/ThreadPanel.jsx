import { useState } from "react";
import { XIcon, SendIcon, MessageSquareIcon } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";

export default function ThreadPanel() {
  const { threadOpen, closeThread, sendThreadReply, isThreadLoading } = useWorkspaceStore();
  const { authUser } = useAuthStore();
  const [reply, setReply] = useState("");

  if (!threadOpen) return null;
  const { parent, replies } = threadOpen;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    await sendThreadReply(parent._id, { text: reply.trim() });
    setReply("");
  };

  const allMessages = [parent, ...replies];

  return (
    <div className="flex flex-col h-full bg-base-100/50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-base-300/40 flex-shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquareIcon className="w-4 h-4 text-primary" />
          <h3 className="text-base-content font-semibold text-sm">Thread</h3>
          {replies.length > 0 && (
            <span className="text-xs text-base-content/40">{replies.length} {replies.length === 1 ? "reply" : "replies"}</span>
          )}
        </div>
        <button onClick={closeThread} className="btn-ghost-sm">
          <XIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {allMessages.map((msg, i) => {
          const isParent = i === 0;
          return (
            <div key={msg._id} className={`flex gap-2.5 ${isParent ? "pb-3 border-b border-base-300/40" : ""}`}>
              <img src={msg.senderId?.profilePic || "/avatar.png"} className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5" alt="" />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-base-content font-semibold text-xs">{msg.senderId?.fullName}</span>
                  <span className="text-base-content/30 text-[10px]">
                    {new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                {msg.text && <p className="text-base-content text-sm break-words">{msg.text}</p>}
                {msg.image && <img src={msg.image} className="rounded-lg max-h-40 mt-1 max-w-full object-cover" alt="" />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reply input */}
      <form onSubmit={handleSend} className="border-t border-base-300/40 p-3 flex gap-2 flex-shrink-0">
        <input
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) handleSend(e); }}
          placeholder="Reply in thread..."
          className="msg-input text-sm"
        />
        {reply.trim() && (
          <button type="submit" className="btn-primary-grad !px-3 !py-2 flex-shrink-0">
            <SendIcon className="w-4 h-4" />
          </button>
        )}
      </form>
    </div>
  );
}
