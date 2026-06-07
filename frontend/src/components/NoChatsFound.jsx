import { MessageCircleIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

export default function NoChatsFound() {
  const { setActiveTab } = useChatStore();
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
      <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
        <MessageCircleIcon className="w-6 h-6 text-primary" />
      </div>
      <div>
        <h4 className="text-base-content font-medium text-sm mb-1">No conversations yet</h4>
        <p className="text-base-content/45 text-xs px-4">Add contacts first, then start chatting</p>
      </div>
      <button
        onClick={() => setActiveTab("contacts")}
        className="text-xs text-primary bg-primary/10 px-4 py-2 rounded-xl hover:bg-primary/20 transition-colors font-medium"
      >
        Find contacts →
      </button>
    </div>
  );
}
