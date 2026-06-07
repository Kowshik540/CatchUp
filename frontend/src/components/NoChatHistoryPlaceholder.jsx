import { MessageCircleIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

const QUICK_REPLIES = [
  { emoji: "👋", text: "Hey there!" },
  { emoji: "😊", text: "How are you?" },
  { emoji: "📅", text: "When are you free?" },
];

export default function NoChatHistoryPlaceholder({ name }) {
  const { sendMessage } = useChatStore();

  const sendQuick = (text) => sendMessage({ text });

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-6 select-none">
      <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-5">
        <MessageCircleIcon className="w-8 h-8 text-primary" />
      </div>
      <h3 className="text-base-content font-semibold text-lg mb-2">
        Say hi to {name}
      </h3>
      <p className="text-base-content/50 text-sm mb-6 max-w-xs">
        This is the beginning of your conversation. Send the first message!
      </p>

      {/* Quick replies */}
      <div className="flex flex-wrap gap-2 justify-center">
        {QUICK_REPLIES.map((r) => (
          <button
            key={r.text}
            onClick={() => sendQuick(r.text)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-base-200 border border-base-300/50 hover:bg-primary/10 hover:border-primary/30 rounded-xl text-sm text-base-content/70 hover:text-base-content transition-all duration-150"
          >
            {r.emoji} {r.text}
          </button>
        ))}
      </div>
    </div>
  );
}
