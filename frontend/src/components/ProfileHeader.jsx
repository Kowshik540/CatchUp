import { useState, useRef } from "react";
import { LogOutIcon, VolumeOffIcon, Volume2Icon, BellIcon, StarIcon, MoreVerticalIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import StarredMessagesView from "./StarredMessagesView";

const mouseClickSound = new Audio("/sounds/mouse-click.mp3");

function ProfileHeader() {
  const { logout, authUser, updateProfile } = useAuthStore();
  const { isSoundEnabled, toggleSound, pendingRequestsCount, setActiveTab } = useChatStore();
  const [selectedImg, setSelectedImg] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showStarred, setShowStarred] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(authUser?.fullName || "");
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64 = reader.result;
      setSelectedImg(base64);
      await updateProfile({ profilePic: base64 });
    };
  };

  const handleNameSave = async () => {
    if (nameInput.trim().length >= 2) {
      await updateProfile({ fullName: nameInput.trim() });
    }
    setEditingName(false);
  };

  if (showStarred) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <StarredMessagesView onClose={() => setShowStarred(false)} />
      </div>
    );
  }

  return (
    <div className="p-4 border-b border-slate-700/50 flex-shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="avatar online flex-shrink-0">
            <button
              className="w-11 h-11 rounded-full overflow-hidden relative group"
              onClick={() => fileInputRef.current.click()}
              aria-label="Change profile picture"
            >
              <img src={selectedImg || authUser?.profilePic || "/avatar.png"} alt="Profile" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-white text-[10px]">Edit</span>
              </div>
            </button>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
          </div>

          {/* Name */}
          {editingName ? (
            <form onSubmit={(e) => { e.preventDefault(); handleNameSave(); }} className="flex items-center gap-1">
              <input
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-200 text-sm w-28 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
              <button type="submit" className="text-xs text-cyan-400 hover:text-cyan-300">✓</button>
              <button type="button" onClick={() => setEditingName(false)} className="text-xs text-slate-500 hover:text-slate-400">✕</button>
            </form>
          ) : (
            <button onClick={() => { setEditingName(true); setNameInput(authUser?.fullName || ""); }} className="text-left">
              <h3 className="text-slate-200 font-medium text-sm truncate max-w-[120px] hover:text-cyan-400 transition-colors">
                {authUser?.fullName}
              </h3>
              <p className="text-green-400 text-xs">Online</p>
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-1.5 items-center">
          <button
            className="relative p-1.5 text-slate-400 hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-700/40"
            onClick={() => setActiveTab("contacts")}
            aria-label="Requests"
          >
            <BellIcon className="w-4 h-4" />
            {pendingRequestsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[8px] font-bold rounded-full min-w-[13px] h-[13px] flex items-center justify-center px-0.5">
                {pendingRequestsCount}
              </span>
            )}
          </button>

          <button
            className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-700/40"
            onClick={() => { mouseClickSound.currentTime = 0; mouseClickSound.play().catch(() => {}); toggleSound(); }}
            aria-label="Toggle sound"
          >
            {isSoundEnabled ? <Volume2Icon className="w-4 h-4" /> : <VolumeOffIcon className="w-4 h-4" />}
          </button>

          {/* More menu */}
          <div className="relative" ref={menuRef}>
            <button
              className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-700/40"
              onClick={() => setShowMenu((v) => !v)}
            >
              <MoreVerticalIcon className="w-4 h-4" />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-8 z-30 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-1 w-44">
                <button
                  onClick={() => { setShowStarred(true); setShowMenu(false); }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  <StarIcon className="w-4 h-4 text-yellow-400" />
                  Starred Messages
                </button>
                <div className="h-px bg-slate-700 my-1" />
                <button
                  onClick={() => { logout(); setShowMenu(false); }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOutIcon className="w-4 h-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileHeader;
