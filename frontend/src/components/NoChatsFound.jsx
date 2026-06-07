import { MessageCircleIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

function NoChatsFound() {
  const { setActiveTab } = useChatStore();

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
      <div className="w-14 h-14 bg-cyan-500/10 rounded-full flex items-center justify-center">
        <MessageCircleIcon className="w-7 h-7 text-cyan-400" />
      </div>
      <div>
        <h4 className="text-slate-200 font-medium text-sm mb-1">No conversations yet</h4>
        <p className="text-slate-500 text-xs px-4">
          Add contacts first, then start a conversation
        </p>
      </div>
      <button
        onClick={() => setActiveTab("contacts")}
        className="text-xs text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-lg hover:bg-cyan-500/20 transition-colors"
      >
        Find contacts
      </button>
    </div>
  );
}

export default NoChatsFound;
