/**
 * ProfileHeader — compact top bar shown in desktop sidebar
 */
import { useState, useRef } from "react";
import { MoreVerticalIcon, StarIcon, LogOutIcon, Volume2Icon, VolumeXIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import StarredMessagesView from "./StarredMessagesView";

const clickSound = new Audio("/sounds/mouse-click.mp3");

export default function ProfileHeader() {
  const { authUser, updateProfile, logout } = useAuthStore();
  const { isSoundEnabled, toggleSound } = useChatStore();

  const [showMenu, setShowMenu] = useState(false);
  const [showStarred, setShowStarred] = useState(false);
  const fileRef = useRef(null);
  const menuRef = useRef(null);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => updateProfile({ profilePic: reader.result });
  };

  if (showStarred) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden border-b border-base-300/30">
        <StarredMessagesView onClose={() => setShowStarred(false)} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-base-200/60 border-b border-base-300/30 flex-shrink-0">
      {/* Avatar + name */}
      <button
        className="flex items-center gap-2.5 hover:opacity-80 transition-opacity active:opacity-60 group"
        onClick={() => fileRef.current?.click()}
        aria-label="Change profile photo"
      >
        <div className="relative flex-shrink-0">
          <img
            src={authUser?.profilePic || "/avatar.png"}
            className="w-10 h-10 rounded-full object-cover"
            alt="Profile"
          />
          <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-white text-[9px] font-medium">EDIT</span>
          </div>
        </div>
        <input type="file" accept="image/*" ref={fileRef} onChange={handleImage} className="hidden" />
        <div className="min-w-0">
          <p className="text-base-content font-semibold text-sm truncate max-w-[140px]">{authUser?.fullName}</p>
          <p className="text-success text-[11px]">Online</p>
        </div>
      </button>

      {/* Actions */}
      <div className="flex items-center gap-0.5">
        <button
          onClick={() => { clickSound.currentTime = 0; clickSound.play().catch(() => {}); toggleSound(); }}
          className="btn-icon-sm"
          title={isSoundEnabled ? "Mute sounds" : "Unmute sounds"}
        >
          {isSoundEnabled ? <Volume2Icon className="w-[18px] h-[18px]" /> : <VolumeXIcon className="w-[18px] h-[18px]" />}
        </button>

        <div className="relative" ref={menuRef}>
          <button onClick={() => setShowMenu((v) => !v)} className="btn-icon-sm" aria-label="More">
            <MoreVerticalIcon className="w-[18px] h-[18px]" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-9 z-50 bg-base-200 border border-base-300/50 rounded-xl shadow-float py-1.5 w-48 animate-scale-in">
              <button
                onClick={() => { setShowStarred(true); setShowMenu(false); }}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-base-content hover:bg-base-300/60 transition-colors"
              >
                <StarIcon className="w-[15px] h-[15px] text-warning" />
                Starred Messages
              </button>
              <div className="h-px bg-base-300/50 mx-3 my-1" />
              <button
                onClick={() => { logout(); setShowMenu(false); }}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-error hover:bg-error/10 transition-colors"
              >
                <LogOutIcon className="w-[15px] h-[15px]" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
