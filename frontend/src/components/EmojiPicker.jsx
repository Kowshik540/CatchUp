import { useEffect, useRef } from "react";

const EMOJI_GROUPS = [
  { label: "Smileys", emojis: ["😀","😂","🥹","😍","🥰","😊","😎","🤔","😢","😡","🥺","😴","🤩","😜","😅","🙄","🥳","😇","🤗","🤭","😈","💀","🫡","🫠","🤡"] },
  { label: "Gestures", emojis: ["👍","👎","👋","🤝","👏","🙌","🤜","🤛","✌️","🤞","🖐️","👌","🤌","🤙","💪","🦾","🙏","🫶","❤️‍🔥","🫰"] },
  { label: "Hearts", emojis: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","💔","💕","💞","💓","💗","💖","💝","💟","♥️","🫀"] },
  { label: "Nature", emojis: ["🐶","🐱","🦊","🐻","🐼","🦁","🦋","🌸","🌺","🌈","⭐","🌙","☀️","⚡","🌊","🔥","🌿","🍀"] },
  { label: "Food", emojis: ["🍕","🍔","🌮","🍣","🍜","🍩","🍦","🎂","🍺","☕","🧃","🍫","🍓","🥑","🍋","🫐","🥂","🍾"] },
  { label: "Objects", emojis: ["📎","📄","📁","💼","🔒","🔑","📱","💻","🎵","🎮","📷","🎁","🔔","🔕","💡","🔍","🛡️","⚙️"] },
  { label: "Symbols", emojis: ["✅","❌","⭐","🔴","🟡","🟢","🔵","🟣","⚫","⚪","♾️","✨","💫","🎯","🏆","🎉","🎊","💯"] },
];

export default function EmojiPicker({ onSelect, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose?.();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute bottom-full left-2 mb-2 w-80 bg-base-200 border border-base-300/60 rounded-2xl shadow-glass z-50 p-3 max-h-72 overflow-y-auto animate-slide-up"
    >
      {EMOJI_GROUPS.map((group) => (
        <div key={group.label} className="mb-3 last:mb-0">
          <p className="text-[10px] text-base-content/40 uppercase tracking-wider font-semibold mb-1.5">{group.label}</p>
          <div className="flex flex-wrap gap-0.5">
            {group.emojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => onSelect(emoji)}
                className="text-xl w-9 h-9 flex items-center justify-center rounded-xl hover:bg-base-300/60 transition-colors active:scale-90"
                type="button"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
