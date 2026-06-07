/**
 * ChatHeader — WhatsApp-style chat top bar
 * Shows avatar, name, online/typing status, call icons, search, more menu
 */
import { useState, useRef, useEffect } from "react";
import {
  ArrowLeftIcon, SearchIcon, XIcon, PhoneIcon, VideoIcon,
  MoreVerticalIcon, UserXIcon, InfoIcon, BellOffIcon,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import GroupInfoPanel from "./GroupInfoPanel";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

function formatLastSeen(lastSeen) {
  if (!lastSeen) return null;
  const diff = Math.floor((Date.now() - new Date(lastSeen)) / 60000);
  if (diff < 1) return "last seen just now";
  if (diff < 60) return `last seen ${diff} minute${diff > 1 ? "s" : ""} ago`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `last seen ${h} hour${h > 1 ? "s" : ""} ago`;
  return `last seen ${new Date(lastSeen).toLocaleDateString()}`;
}

// Dummy call UI toast (no actual WebRTC)
function showCallToast(type, name) {
  toast.custom(
    (t) => (
      <div className={`flex items-center gap-4 bg-base-200 border border-base-300/60 rounded-2xl px-5 py-4 shadow-float-lg ${t.visible ? "animate-fade-up" : "opacity-0"}`}>
        <div className={`w-11 h-11 rounded-full flex items-center justify-center ${type === "video" ? "bg-primary/20 text-primary" : "bg-success/20 text-success"}`}>
          {type === "video" ? <VideoIcon className="w-5 h-5" /> : <PhoneIcon className="w-5 h-5" />}
        </div>
        <div>
          <p className="text-base-content font-semibold text-sm">{type === "video" ? "Video" : "Voice"} Call</p>
          <p className="text-base-content/50 text-xs">{name} · Calling…</p>
        </div>
        <button onClick={() => toast.dismiss(t.id)} className="ml-auto w-9 h-9 rounded-full bg-error/20 text-error flex items-center justify-center hover:bg-error/30 transition-colors">
          <XIcon className="w-4 h-4" />
        </button>
      </div>
    ),
    { duration: 5000, position: "top-center" }
  );
}

export default function ChatHeader({ onBack }) {
  const {
    selectedUser, selectedGroup,
    setSelectedUser, setSelectedGroup,
    typingUsers, searchMessages, clearSearch, searchResults,
  } = useChatStore();
  const { onlineUsers, authUser } = useAuthStore();

  const [showSearch, setShowSearch] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  const isGroup = !!selectedGroup;
  const isOnline = selectedUser ? onlineUsers.includes(selectedUser._id) : false;
  const typingList = Object.keys(typingUsers);
  const isTyping = typingList.length > 0;
  const lastSeen = formatLastSeen(selectedUser?.lastSeen);

  // Close menu on outside click
  useEffect(() => {
    const h = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
    };
    if (showMenu) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [showMenu]);

  // Focus search input when opened
  useEffect(() => {
    if (showSearch) setTimeout(() => searchRef.current?.focus(), 50);
  }, [showSearch]);

  const handleClose = () => {
    if (isGroup) setSelectedGroup(null);
    else setSelectedUser(null);
    clearSearch();
    setShowSearch(false);
    onBack?.();
  };

  const handleBlock = async () => {
    if (!selectedUser) return;
    try {
      await axiosInstance.post(`/auth/block/${selectedUser._id}`);
      toast.success(`${selectedUser.fullName} blocked`);
      handleClose();
    } catch {
      toast.error("Failed to block user");
    }
    setShowMenu(false);
  };

  const avatar = isGroup
    ? selectedGroup?.avatar
    : selectedUser?.profilePic;

  const name = isGroup ? selectedGroup?.name : selectedUser?.fullName;

  let subtitle;
  if (isGroup) {
    subtitle = isTyping
      ? `${typingList.length} typing…`
      : `${selectedGroup.members?.length || 0} members`;
  } else if (isTyping) {
    subtitle = "typing…";
  } else if (isOnline) {
    subtitle = "online";
  } else if (lastSeen) {
    subtitle = lastSeen;
  } else {
    subtitle = null;
  }

  return (
    <>
      <div className="flex items-center gap-2 px-2 md:px-3 py-2 bg-base-200/80 backdrop-blur-md border-b border-base-300/30 flex-shrink-0 min-h-[60px]">
        {/* Back button (mobile always, desktop never) */}
        <button
          onClick={handleClose}
          className="btn-icon md:hidden"
          aria-label="Back"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>

        {/* Avatar + name (clickable for group info) */}
        <button
          className="flex items-center gap-3 flex-1 min-w-0 active:opacity-70 transition-opacity text-left"
          onClick={() => isGroup && setShowGroupInfo(true)}
        >
          <div className="relative flex-shrink-0">
            {avatar ? (
              <img src={avatar} className="w-10 h-10 rounded-full object-cover" alt={name} />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/40 to-primary/20 flex items-center justify-center text-base font-bold text-primary">
                {name?.[0]?.toUpperCase()}
              </div>
            )}
            {/* Online indicator */}
            {!isGroup && isOnline && (
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-base-200" />
            )}
          </div>

          <div className="min-w-0">
            <p className="text-base-content font-semibold text-[15px] leading-tight truncate">{name}</p>
            {subtitle && (
              <p className={`text-[12px] leading-tight truncate ${isTyping ? "text-primary animate-pulse-gentle" : "text-base-content/50"}`}>
                {isTyping ? (
                  <span className="flex items-center gap-1">
                    <span className="typing-indicator flex gap-0.5 items-center">
                      <span /><span /><span />
                    </span>
                    typing
                  </span>
                ) : subtitle}
              </p>
            )}
          </div>
        </button>

        {/* Action icons */}
        <div className="flex items-center gap-0.5 flex-shrink-0">
          {/* Voice call */}
          <button
            className="btn-icon"
            onClick={() => showCallToast("voice", name)}
            aria-label="Voice call"
          >
            <PhoneIcon className="w-[19px] h-[19px]" />
          </button>

          {/* Video call */}
          <button
            className="btn-icon"
            onClick={() => showCallToast("video", name)}
            aria-label="Video call"
          >
            <VideoIcon className="w-[19px] h-[19px]" />
          </button>

          {/* Search toggle */}
          {showSearch ? (
            <div className="flex items-center gap-1 animate-scale-in">
              <input
                ref={searchRef}
                value={searchQ}
                onChange={(e) => { setSearchQ(e.target.value); searchMessages(e.target.value, selectedUser?._id || null); }}
                placeholder="Search in chat…"
                className="bg-base-100/60 border border-base-300/60 rounded-lg px-3 py-1.5 text-sm text-base-content placeholder-base-content/30 focus:outline-none focus:ring-1 focus:ring-primary/50 w-36 sm:w-48"
              />
              <button
                onClick={() => { setShowSearch(false); setSearchQ(""); clearSearch(); }}
                className="btn-icon"
              >
                <XIcon className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={() => setShowSearch(true)} className="btn-icon" aria-label="Search">
              <SearchIcon className="w-[19px] h-[19px]" />
            </button>
          )}

          {/* Group info button (desktop) */}
          {isGroup && (
            <button onClick={() => setShowGroupInfo(true)} className="btn-icon hidden md:flex" aria-label="Group info">
              <InfoIcon className="w-[19px] h-[19px]" />
            </button>
          )}

          {/* More menu */}
          <div className="relative" ref={menuRef}>
            <button onClick={() => setShowMenu((v) => !v)} className="btn-icon" aria-label="More options">
              <MoreVerticalIcon className="w-[19px] h-[19px]" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-10 z-50 bg-base-200 border border-base-300/50 rounded-xl shadow-float py-1.5 w-52 animate-scale-in">
                {isGroup && (
                  <button
                    onClick={() => { setShowGroupInfo(true); setShowMenu(false); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-base-content hover:bg-base-300/60 transition-colors"
                  >
                    <InfoIcon className="w-4 h-4" /> Group Info
                  </button>
                )}
                <button
                  onClick={() => setShowMenu(false)}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-base-content hover:bg-base-300/60 transition-colors"
                >
                  <BellOffIcon className="w-4 h-4" /> Mute notifications
                </button>
                {!isGroup && (
                  <button
                    onClick={handleBlock}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-error hover:bg-error/10 transition-colors"
                  >
                    <UserXIcon className="w-4 h-4" /> Block contact
                  </button>
                )}
                <button
                  onClick={handleClose}
                  className="hidden md:flex items-center gap-3 w-full px-4 py-2.5 text-sm text-base-content hover:bg-base-300/60 transition-colors"
                >
                  <XIcon className="w-4 h-4" /> Close chat
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search results banner */}
      {showSearch && searchQ && searchResults.length > 0 && (
        <div className="px-4 py-1.5 bg-primary/10 border-b border-primary/20 flex items-center gap-3 flex-shrink-0 animate-slide-down">
          <SearchIcon className="w-3.5 h-3.5 text-primary flex-shrink-0" />
          <div className="flex-1 overflow-x-auto flex gap-2 scrollbar-none">
            {searchResults.slice(0, 5).map((r) => (
              <span key={r._id} className="text-[11px] text-base-content/70 bg-base-300/60 px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0">
                {r.text?.slice(0, 35)}{r.text?.length > 35 ? "…" : ""}
              </span>
            ))}
          </div>
          <span className="text-[11px] text-primary font-medium flex-shrink-0">{searchResults.length}</span>
        </div>
      )}

      {/* Group info panel */}
      {showGroupInfo && selectedGroup && (
        <GroupInfoPanel onClose={() => setShowGroupInfo(false)} />
      )}
    </>
  );
}
