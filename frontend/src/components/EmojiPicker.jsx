import { useEffect, useRef } from "react";

const EMOJI_GROUPS = [
  { label: "Smileys", emojis: ["😀","😂","😍","🥰","😊","😎","🤔","😢","😡","🥺","😴","🤩","😜","😅","🙄","🥳","😇","🤗","😈","💀"] },
  { label: "Gestures", emojis: ["👍","👎","👋","🤝","👏","🙌","🤜","🤛","✌️","🤞","🖐️","👌","🤌","🤙","💪","🦾","🙏"] },
  { label: "Hearts", emojis: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","💔","💕","💞","💓","💗","💖","💝","💟","♥️"] },
  { label: "Objects", emojis: ["📎","📄","📁","📂","💼","🔒","🔑","📱","💻","🎵","🎮","📷","🎁","🔔","🔕","💡","🔍"] },
  { label: "Nature", emojis: ["🐶","🐱","🦊","🐻","🐼","🦁","🐯","🦋","🌸","🌺","🌈","⭐","🌙","☀️","⚡","🌊","🔥"] },
  { label: "Food", emojis: ["🍕","🍔","🌮","🍣","🍜","🍩","🍦","🎂","🍺","☕","🧃","🍫","🍓","🥑","🍋","🫐","🥂"] },
];

function EmojiPicker({ onSelect, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute bottom-full left-3 mb-2 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 p-3 max-h-64 overflow-y-auto"
    >
      {EMOJI_GROUPS.map((group) => (
        <div key={group.label} className="mb-3">
          <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">{group.label}</p>
          <div className="flex flex-wrap gap-1">
            {group.emojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => onSelect(emoji)}
                className="text-xl hover:bg-slate-700 rounded p-0.5 transition-colors"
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

export default EmojiPicker;
