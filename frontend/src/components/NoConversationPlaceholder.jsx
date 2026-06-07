/**
 * NoConversationPlaceholder — WhatsApp Web style empty state
 */
import { LockIcon, MessageCircleIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

export default function NoConversationPlaceholder() {
  const { authUser } = useAuthStore();

  return (
    <div className="flex flex-col items-center justify-center h-full chat-wallpaper-default select-none">
      {/* Center card */}
      <div className="flex flex-col items-center gap-6 max-w-sm px-8 py-12 text-center">
        {/* Big icon */}
        <div className="relative">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/15">
            <MessageCircleIcon className="w-14 h-14 text-primary/60" strokeWidth={1.5} />
          </div>
          {/* Decorative dots */}
          <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-primary/30 animate-pulse-gentle" />
          <div className="absolute -bottom-1 -left-3 w-3 h-3 rounded-full bg-primary/20 animate-pulse-gentle" style={{ animationDelay: "0.5s" }} />
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-base-content mb-2">
            CatchUp for Web
          </h2>
          <p className="text-base-content/50 text-sm leading-relaxed">
            Send and receive messages without keeping your phone online. Use CatchUp on up to 4 linked devices and 1 phone.
          </p>
        </div>

        {/* WhatsApp-style tips */}
        <div className="grid grid-cols-2 gap-2.5 w-full text-left">
          {[
            { emoji: "💬", text: "Tap a chat to open" },
            { emoji: "📎", text: "Share files & docs" },
            { emoji: "🎤", text: "Send voice notes" },
            { emoji: "👥", text: "Create group chats" },
          ].map(({ emoji, text }) => (
            <div key={text} className="flex items-center gap-2 text-[12px] text-base-content/40">
              <span>{emoji}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom security badge */}
      <div className="absolute bottom-6 flex items-center gap-1.5 text-[11px] text-base-content/30">
        <LockIcon className="w-3 h-3" />
        Your personal messages are end-to-end encrypted
      </div>
    </div>
  );
}
