import { useState } from "react";
import { XIcon, SearchIcon, InfoIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import GroupInfoPanel from "./GroupInfoPanel";

function formatLastSeen(lastSeen) {
  if (!lastSeen) return "Online";
  const date = new Date(lastSeen);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Last seen just now";
  if (diffMins < 60) return `Last seen ${diffMins}m ago`;
  const h = Math.floor(diffMins / 60);
  if (h < 24) return `Last seen ${h}h ago`;
  return `Last seen ${date.toLocaleDateString()}`;
}

function ChatHeader() {
  const { selectedUser, selectedGroup, setSelectedUser, setSelectedGroup, typingUsers, searchMessages, clearSearch, searchResults, isSearching } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const [showSearch, setShowSearch] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [searchQ, setSearchQ] = useState("");

  const isGroup = !!selectedGroup;
  const person = selectedUser;

  const isOnline = person ? onlineUsers.includes(person._id) : false;
  const typingList = Object.keys(typingUsers);
  const isTyping = typingList.length > 0;

  const handleClose = () => {
    if (isGroup) setSelectedGroup(null);
    else setSelectedUser(null);
    clearSearch();
    setShowSearch(false);
  };

  const handleSearch = (e) => {
    const v = e.target.value;
    setSearchQ(v);
    const contactId = selectedUser?._id || null;
    searchMessages(v, contactId);
  };

  return (
    <>
      <div className="flex justify-between items-center bg-slate-800/50 border-b border-slate-700/50 px-4 py-3 min-h-[64px] flex-shrink-0">
        <div className="flex items-center gap-3">
          {isGroup ? (
            <>
              <button onClick={() => setShowGroupInfo(true)} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-700 flex-shrink-0">
                  {selectedGroup.avatar ? (
                    <img src={selectedGroup.avatar} alt={selectedGroup.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg font-bold text-slate-300">
                      {selectedGroup.name[0].toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-slate-200 font-medium text-sm">{selectedGroup.name}</h3>
                  <p className="text-xs text-slate-400">{selectedGroup.members?.length} members</p>
                </div>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div className={`avatar ${isOnline ? "online" : "offline"}`}>
                <div className="w-10 rounded-full">
                  <img src={person?.profilePic || "/avatar.png"} alt={person?.fullName} />
                </div>
              </div>
              <div>
                <h3 className="text-slate-200 font-medium text-sm">{person?.fullName}</h3>
                <p className="text-xs">
                  {isTyping ? (
                    <span className="text-cyan-400 animate-pulse">typing...</span>
                  ) : isOnline ? (
                    <span className="text-green-400">Online</span>
                  ) : (
                    <span className="text-slate-400">{formatLastSeen(person?.lastSeen)}</span>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Search in chat */}
          {showSearch ? (
            <input
              autoFocus
              value={searchQ}
              onChange={handleSearch}
              placeholder="Search messages..."
              className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 w-48"
            />
          ) : null}

          <button
            onClick={() => { setShowSearch((v) => !v); if (showSearch) { setSearchQ(""); clearSearch(); } }}
            className="p-2 text-slate-400 hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-700"
            aria-label="Search"
          >
            <SearchIcon className="w-4 h-4" />
          </button>

          {isGroup && (
            <button
              onClick={() => setShowGroupInfo(true)}
              className="p-2 text-slate-400 hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-700"
              aria-label="Group info"
            >
              <InfoIcon className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-700"
            aria-label="Close"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search results banner */}
      {showSearch && searchQ && (
        <div className="bg-slate-800/80 border-b border-slate-700/50 px-4 py-2 text-xs text-slate-400">
          {isSearching ? "Searching..." : `${searchResults.length} result${searchResults.length !== 1 ? "s" : ""} for "${searchQ}"`}
        </div>
      )}

      {/* Group info panel */}
      {showGroupInfo && selectedGroup && (
        <GroupInfoPanel onClose={() => setShowGroupInfo(false)} />
      )}
    </>
  );
}

export default ChatHeader;
