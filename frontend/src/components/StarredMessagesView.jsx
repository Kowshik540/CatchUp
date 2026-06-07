import { useEffect } from "react";
import { XIcon, StarIcon, FileIcon, DownloadIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";

function StarredMessagesView({ onClose }) {
  const { starredMessages, isStarredLoading, getStarredMessages, starMessage } = useChatStore();
  const { authUser } = useAuthStore();

  useEffect(() => { getStarredMessages(); }, [getStarredMessages]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50 flex-shrink-0">
        <div className="flex items-center gap-2">
          <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <h3 className="text-slate-200 font-semibold text-sm">Starred Messages</h3>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors">
          <XIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isStarredLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : starredMessages.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <StarIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No starred messages</p>
            <p className="text-xs mt-1">Star messages to find them here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {starredMessages.map((msg) => {
              const isMine = msg.senderId._id === authUser._id || msg.senderId._id?.toString() === authUser._id;
              return (
                <div key={msg._id} className={`p-3 rounded-xl border ${isMine ? "bg-cyan-500/10 border-cyan-500/20" : "bg-slate-800/50 border-slate-700/50"}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <img src={msg.senderId.profilePic || "/avatar.png"} className="w-6 h-6 rounded-full object-cover" alt="" />
                    <span className="text-xs text-slate-400 font-medium">{isMine ? "You" : msg.senderId.fullName}</span>
                    <span className="text-[10px] text-slate-600 ml-auto">
                      {new Date(msg.createdAt).toLocaleDateString()} {new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>

                  {msg.image && <img src={msg.image} alt="" className="rounded-lg max-h-40 object-cover mb-2" />}
                  {msg.document && (
                    <a href={msg.document.url} target="_blank" rel="noreferrer" download={msg.document.name}
                      className="flex items-center gap-2 bg-slate-700 rounded-lg px-3 py-2 mb-2 hover:bg-slate-600 transition-colors">
                      <FileIcon className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs text-slate-300 truncate">{msg.document.name}</span>
                      <DownloadIcon className="w-3.5 h-3.5 text-slate-400 ml-auto flex-shrink-0" />
                    </a>
                  )}
                  {msg.text && <p className="text-slate-200 text-sm">{msg.text}</p>}

                  <div className="flex justify-end mt-2">
                    <button
                      onClick={() => starMessage(msg._id)}
                      className="text-yellow-400 hover:text-slate-400 transition-colors"
                      title="Unstar"
                    >
                      <StarIcon className="w-4 h-4 fill-current" />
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

export default StarredMessagesView;
