import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";
import { PlusIcon, SearchIcon } from "lucide-react";
import CreateGroupModal from "./CreateGroupModal";

function formatTime(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }
  const diffDays = Math.floor((now - date) / 86400000);
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString();
}

function GroupsList() {
  const { groups, isGroupsLoading, getGroups, setSelectedGroup, selectedGroup } = useChatStore();
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    getGroups();
  }, [getGroups]);

  if (isGroupsLoading) return <UsersLoadingSkeleton />;

  const filtered = groups.filter((g) => g.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col gap-2">
      {/* Search + Create */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search groups..."
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-lg py-2 pl-8 pr-3 text-slate-200 text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="p-2 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-colors flex-shrink-0"
          aria-label="Create group"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-8 text-slate-500 text-sm">
          <p>No groups yet</p>
          <button onClick={() => setShowCreate(true)} className="mt-2 text-cyan-400 hover:underline text-xs">
            Create one
          </button>
        </div>
      ) : (
        filtered.map((group) => (
          <button
            key={group._id}
            onClick={() => setSelectedGroup(group)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
              selectedGroup?._id === group._id ? "bg-cyan-500/20 border border-cyan-500/30" : "hover:bg-slate-700/40"
            }`}
          >
            <div className="w-11 h-11 rounded-full overflow-hidden bg-slate-700 flex-shrink-0 flex items-center justify-center">
              {group.avatar ? (
                <img src={group.avatar} alt={group.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg font-bold text-slate-300">{group.name[0].toUpperCase()}</span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-slate-200 font-medium text-sm truncate">{group.name}</span>
                {group.lastMessage && (
                  <span className="text-slate-500 text-[10px] flex-shrink-0 ml-1">
                    {formatTime(group.lastMessage.createdAt)}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-0.5">
                <p className="text-slate-500 text-xs truncate">
                  {group.lastMessage
                    ? (group.lastMessage.senderId?.fullName || "Someone") + ": " +
                      (group.lastMessage.text || (group.lastMessage.image ? "📷 Photo" : "📎 File"))
                    : `${group.members?.length} members`}
                </p>
                {group.unreadCount > 0 && (
                  <span className="flex-shrink-0 ml-1 bg-cyan-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {group.unreadCount > 99 ? "99+" : group.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))
      )}

      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}

export default GroupsList;
