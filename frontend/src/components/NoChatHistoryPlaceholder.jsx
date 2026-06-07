import { useChatStore } from "../store/useChatStore";

const STARTERS = [
  { emoji: "👋", text: "Say hello!" },
  { emoji: "😊", text: "How are you?" },
  { emoji: "📅", text: "Let's catch up" },
];

export default function NoChatHistoryPlaceholder({ name }) {
  const { sendMessage } = useChatStore();

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-8 py-6 select-none">
      <div className="max-w-xs">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mb-5 border border-primary/15">
          <span className="text-3xl">👋</span>
        </div>
        <h3 className="text-base-content font-semibold text-lg mb-2">
          Say hi to {name}!
        </h3>
        <p className="text-base-content/45 text-sm mb-6 leading-relaxed">
          This is the beginning of your conversation. Send the first message!
        </p>

        {/* Quick starter buttons */}
        <div className="flex flex-wrap gap-2 justify-center">
          {STARTERS.map(({ emoji, text }) => (
            <button
              key={text}
              onClick={() => sendMessage({ text: `${emoji} ${text}` })}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-base-200/70 border border-base-300/50 hover:bg-primary/10 hover:border-primary/30 rounded-full text-[13px] text-base-content/60 hover:text-base-content transition-all duration-150 active:scale-95"
            >
              <span>{emoji}</span> {text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
