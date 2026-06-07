import { useState } from "react";
import { ArrowLeftIcon, SearchIcon, InfoIcon, XIcon, MoreVerticalIcon, UserXIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import GroupInfoPanel from "./GroupInfoPanel";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

function formatLastSeen(lastSeen) {
  if (!lastSeen) return null;
  const date = new Date(lastSeen);
  const diffMins = Math.floor((Date.now() - date) / 60000);
  if (diffMins < 1) return "last seen just now";
  if (diffMins < 60) return `last seen ${diffMins}m ago`;
  const h = Math.floor(diffMins / 60);
  if (h < 24) return `last seen ${h}h ago`;
  return `last seen ${date.toLocaleDateString()}`;
}

export default function ChatHeader({ onBack }) {
  const {
    selectedUser, selectedGroup,
    setSelectedUser, setSelectedGroup,
    typingUsers, searchMessages, clearSearch, searchResults, isSearching,
  } = useChatStore();
  const { onlineUsers, authUser } = useAuthStore();

  const [showSearch, setShowSearch] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [searchQ, setSearchQ] = useState("");

  const isGroup = !!selectedGroup;
  const isOnline = selectedUser ? onlineUsers.includes(selectedUser._id) : false;
  const typingList = Object.keys(typingUsers);
  const isTyping = typingList.length > 0;

  const lastSeen = formatLastSeen(selectedUser?.lastSeen);

  const handleClose = () => {
    if (isGroup) setSelectedGroup(null);
    else setSelectedUser(null);
    clearSearch();
    setShowSearch(false);
    onBack?.();
  };

  const handleSearch = (v) => {
    setSearchQ(v);
    searchMessages(v, selectedUser?._id || null);
  };

  const handleBlock = async () => {
    if (!selectedUser) return;
    try {
      await axiosInstance.post(`/auth/block/${selectedUser._id}`);
      toast.success(`${selectedUser.fullName} blocked`);
      setSelectedUser(null);
      onBack?.();
    } catch {
      toast.error("Failed to block user");
    }
    setShowMenu(false);
  };

  return (
    <>
      <div className="flex items-center gap-2 px-3 md:px-4 py-3 bg-base-100/90 backdrop-blur-sm border-b border-base-300/40 flex-shrink-0 min-h-[60px]">
        {/* Mobile back button */}
        <button
          onClick={handleClose}
          className="md:hidden btn-ghost-sm flex-shrink-0"
          aria-label="Back"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>

        {/* Avatar + info */}
        <button
          className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity text-left"
          onClick={() => isGroup && setShowGroupInfo(true)}
        >
          {isGroup ? (
            <div className="w-10 h-10 rounded-full overflow-hidden bg-base-300 flex-shrink-0 flex items-center justify-center">
              {selectedGroup.avatar ? (
                <img src={selectedGroup.avatar} alt={selectedGroup.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-base font-bold text-base-content/70">
                  {selectedGroup.name[0].toUpperCase()}
                </span>
              )}
            </div>
          ) : (
            <div className={`avatar ${isOnline ? "online" : "offline"} flex-shrink-0`}>
              <div className="w-10 rounded-full">
                <img src={selectedUser?.profilePic || "/avatar.png"} alt={selectedUser?.fullName} />
              </div>
            </div>
          )}

          <div className="min-w-0">
            <p className="text-base-content font-semibold text-sm truncate">
              {isGroup ? selectedGroup.name : selectedUser?.fullName}
            </p>
            <p className="text-xs truncate">
              {isGroup ? (
                <span className="text-base-content/50">
                  {isTyping
                    ? `${typingList.length} member${typingList.length > 1 ? "s" : ""} typing...`
                    : `${selectedGroup.members?.length} members`}
                </span>
              ) : isTyping ? (
                <span className="text-primary animate-pulse">typing...</span>
              ) : isOnline ? (
                <span className="text-success">Online</span>
              ) : lastSeen ? (
                <span className="text-base-content/50">{lastSeen}</span>
              ) : null}
            </p>
          </div>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Search toggle */}
          {showSearch ? (
            <div className="flex items-center gap-1">
              <input
                autoFocus
                value={searchQ}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search..."
                className="bg-base-200 border border-base-300/60 rounded-xl px-3 py-1.5 text-sm text-base-content placeholder-base-content/30 focus:outline-none focus:ring-1 focus:ring-primary w-40 sm:w-52"
              />
              <button
                onClick={() => { setShowSearch(false); setSearchQ(""); clearSearch(); }}
                className="btn-ghost-sm"
              >
                <XIcon className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={() => setShowSearch(true)} className="btn-ghost-sm" aria-label="Search">
              <SearchIcon className="w-4 h-4" />
            </button>
          )}

          {/* Group info */}
          {isGroup && (
            <button onClick={() => setShowGroupInfo(true)} className="btn-ghost-sm" aria-label="Group info">
              <InfoIcon className="w-4 h-4" />
            </button>
          )}

          {/* More options menu */}
          {!isGroup && (
            <div className="relative">
              <button onClick={() => setShowMenu((v) => !v)} className="btn-ghost-sm" aria-label="More">
                <MoreVerticalIcon className="w-4 h-4" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-9 z-40 bg-base-200 border border-base-300/60 rounded-xl shadow-glass py-1.5 w-44 animate-fade-in">
                  <button
                    onClick={handleBlock}
                    className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <UserXIcon className="w-4 h-4" />
                    Block user
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Desktop close */}
          <button onClick={handleClose} className="btn-ghost-sm hidden md:flex" aria-label="Close">
            <XIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showGroupInfo && selectedGroup && (
        <GroupInfoPanel onClose={() => setShowGroupInfo(false)} />
      )}
    </>
  );
}
