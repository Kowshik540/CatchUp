import { useEffect } from "react";
import { XIcon, StarIcon, FileIcon, DownloadIcon, ArrowLeftIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";

export default function StarredMessagesView({ onClose }) {
  const { starredMessages, isStarredLoading, getStarredMessages, starMessage } = useChatStore();
  const { authUser } = useAuthStore();

  useEffect(() => { getStarredMessages(); }, [getStarredMessages]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-base-300/50 flex-shrink-0 bg-base-100/90 backdrop-blur-sm">
        <button onClick={onClose} className="btn-ghost-sm -ml-1">
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <StarIcon className="w-4 h-4 text-warning fill-warning" />
          <h3 className="text-base-content font-semibold text-sm">Starred Messages</h3>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isStarredLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : starredMessages.length === 0 ? (
          <div className="text-center py-16 text-base-content/40">
            <StarIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm font-medium">No starred messages</p>
            <p className="text-xs mt-1 opacity-70">Long-press any message and tap ⭐ to star it</p>
          </div>
        ) : (
          <div className="space-y-3">
            {starredMessages.map((msg) => {
              const isMine = msg.senderId._id === authUser._id || msg.senderId._id?.toString() === authUser._id;
              const date = new Date(msg.createdAt);
              return (
                <div
                  key={msg._id}
                  className={`p-3.5 rounded-2xl border ${
                    isMine
                      ? "bg-primary/5 border-primary/15"
                      : "bg-base-200/50 border-base-300/30"
                  }`}
                >
                  {/* Sender + time */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <img src={msg.senderId.profilePic || "/avatar.png"} className="w-6 h-6 rounded-full object-cover" alt="" />
                      <span className="text-xs text-base-content/60 font-medium">
                        {isMine ? "You" : msg.senderId.fullName}
                      </span>
                    </div>
                    <span className="text-[10px] text-base-content/30">
                      {date.toLocaleDateString()} {date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>

                  {/* Content */}
                  {msg.image && (
                    <img src={msg.image} alt="" className="rounded-xl max-h-40 object-cover mb-2 w-full" />
                  )}
                  {msg.document && (
                    <a
                      href={msg.document.url}
                      target="_blank"
                      rel="noreferrer"
                      download={msg.document.name}
                      className="flex items-center gap-2 bg-base-300/40 rounded-xl px-3 py-2 mb-2 hover:bg-base-300/60 transition-colors"
                    >
                      <FileIcon className="w-4 h-4 text-primary" />
                      <span className="text-xs text-base-content/70 truncate flex-1">{msg.document.name}</span>
                      <DownloadIcon className="w-3.5 h-3.5 text-base-content/40 flex-shrink-0" />
                    </a>
                  )}
                  {msg.text && (
                    <p className="text-base-content text-sm leading-relaxed">{msg.text}</p>
                  )}

                  {/* Unstar */}
                  <div className="flex justify-end mt-2">
                    <button
                      onClick={() => starMessage(msg._id)}
                      className="flex items-center gap-1 text-xs text-warning hover:text-base-content/40 transition-colors font-medium"
                      title="Remove star"
                    >
                      <StarIcon className="w-3.5 h-3.5 fill-current" />
                      Unstar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
