import { useState, useRef } from "react";
import { StarIcon, MoreVerticalIcon, LogOutIcon, Volume2Icon, VolumeXIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import StarredMessagesView from "./StarredMessagesView";

const mouseClickSound = new Audio("/sounds/mouse-click.mp3");

export default function ProfileHeader() {
  const { authUser, updateProfile, logout } = useAuthStore();
  const { isSoundEnabled, toggleSound, activeTab } = useChatStore();

  const [imgPreview, setImgPreview] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showStarred, setShowStarred] = useState(false);
  const fileRef = useRef(null);
  const menuRef = useRef(null);

  const tabTitle = { chats: "Chats", groups: "Groups", contacts: "People", status: "Updates" };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      setImgPreview(reader.result);
      await updateProfile({ profilePic: reader.result });
    };
  };

  if (showStarred) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden border-b border-base-300/40">
        <StarredMessagesView onClose={() => setShowStarred(false)} />
      </div>
    );
  }

  return (
    <div className="px-4 py-3 border-b border-base-300/40 flex items-center justify-between gap-3 flex-shrink-0 bg-base-100/80 backdrop-blur-sm">
      {/* Left: avatar + title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          className="relative w-9 h-9 rounded-full overflow-hidden flex-shrink-0 group"
          onClick={() => fileRef.current?.click()}
          aria-label="Change photo"
        >
          <img
            src={imgPreview || authUser?.profilePic || "/avatar.png"}
            alt="me"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-white text-[9px]">Edit</span>
          </div>
        </button>
        <input type="file" accept="image/*" ref={fileRef} onChange={handleImageUpload} className="hidden" />

        <h2 className="text-base-content font-semibold text-sm truncate">
          {tabTitle[activeTab] || "CatchUp"}
        </h2>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={() => { mouseClickSound.currentTime = 0; mouseClickSound.play().catch(() => {}); toggleSound(); }}
          className="btn-ghost-sm"
          aria-label="Toggle sound"
          title={isSoundEnabled ? "Mute sounds" : "Unmute sounds"}
        >
          {isSoundEnabled ? <Volume2Icon className="w-4 h-4" /> : <VolumeXIcon className="w-4 h-4" />}
        </button>

        {/* More menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu((v) => !v)}
            className="btn-ghost-sm"
            aria-label="More options"
          >
            <MoreVerticalIcon className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-9 z-40 bg-base-200 border border-base-300/60 rounded-2xl shadow-glass py-1.5 w-48 animate-fade-in">
              <button
                onClick={() => { setShowStarred(true); setShowMenu(false); }}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-base-content hover:bg-base-300/60 transition-colors"
              >
                <StarIcon className="w-4 h-4 text-yellow-400" />
                Starred Messages
              </button>
              <div className="h-px bg-base-300/60 mx-3 my-1" />
              <button
                onClick={() => { logout(); setShowMenu(false); }}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOutIcon className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
