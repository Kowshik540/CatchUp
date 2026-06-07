import { MessageCircleIcon, ZapIcon, ShieldIcon } from "lucide-react";

const FEATURES = [
  { icon: "💬", text: "Real-time messaging" },
  { icon: "🎤", text: "Voice notes" },
  { icon: "📎", text: "File sharing" },
  { icon: "👥", text: "Group chats" },
];

export default function NoConversationPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 select-none">
      {/* Animated logo */}
      <div className="relative mb-8">
        <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/5 rounded-3xl flex items-center justify-center border border-primary/20">
          <MessageCircleIcon className="w-12 h-12 text-primary" />
        </div>
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-success rounded-full border-2 border-base-100 flex items-center justify-center">
          <ZapIcon className="w-3 h-3 text-white" />
        </div>
      </div>

      <h2 className="text-2xl font-bold text-base-content mb-2">Start a conversation</h2>
      <p className="text-base-content/50 text-sm max-w-sm leading-relaxed mb-8">
        Select a chat from the sidebar, or find a contact to start messaging.
      </p>

      {/* Feature pills */}
      <div className="flex flex-wrap gap-2 justify-center max-w-xs">
        {FEATURES.map((f) => (
          <span key={f.text} className="flex items-center gap-1.5 bg-base-200 border border-base-300/50 px-3 py-1.5 rounded-full text-xs text-base-content/60">
            <span>{f.icon}</span>
            {f.text}
          </span>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-2 text-xs text-base-content/30">
        <ShieldIcon className="w-3 h-3" />
        <span>Your messages are private and secure</span>
      </div>
    </div>
  );
}
