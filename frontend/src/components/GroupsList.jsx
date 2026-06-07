import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";
import { PlusIcon, SearchIcon, UsersIcon } from "lucide-react";
import CreateGroupModal from "./CreateGroupModal";

function formatTime(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }
  if (Math.floor((now - d) / 86400000) === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function GroupsList({ onSelect }) {
  const { groups, isGroupsLoading, getGroups, setSelectedGroup, selectedGroup } = useChatStore();
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => { getGroups(); }, [getGroups]);

  if (isGroupsLoading) return <UsersLoadingSkeleton />;

  const filtered = groups.filter((g) => g.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-1">
      {/* Search + Create */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-base-content/30" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search groups..."
            className="w-full bg-base-200/60 border border-base-300/40 rounded-xl py-2 pl-8.5 pr-3 text-base-content text-xs placeholder-base-content/30 focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="p-2 bg-primary/15 text-primary rounded-xl hover:bg-primary/25 transition-colors flex-shrink-0"
          aria-label="Create group"
        >
          <PlusIcon className="w-4 h-4" />
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-10">
          <UsersIcon className="w-10 h-10 text-base-content/20 mx-auto mb-3" />
          <p className="text-base-content/50 text-sm">No groups yet</p>
          <button onClick={() => setShowCreate(true)} className="mt-2 text-primary text-xs hover:underline">
            Create your first group →
          </button>
        </div>
      ) : (
        filtered.map((group) => {
          const isSelected = selectedGroup?._id === group._id;
          const lastMsg = group.lastMessage;
          const preview = lastMsg
            ? `${lastMsg.senderId?.fullName || "Someone"}: ${lastMsg.text || (lastMsg.image ? "📷" : "📎")}`
            : `${group.members?.length || 0} members`;

          return (
            <button
              key={group._id}
              onClick={() => { setSelectedGroup(group); onSelect?.(); }}
              className={`sidebar-item ${isSelected ? "sidebar-item-active" : ""}`}
            >
              {/* Avatar */}
              <div className="w-11 h-11 rounded-full overflow-hidden bg-base-300 flex-shrink-0 flex items-center justify-center">
                {group.avatar ? (
                  <img src={group.avatar} alt={group.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-base font-bold text-base-content/60">{group.name[0].toUpperCase()}</span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium truncate ${isSelected ? "text-primary" : "text-base-content"}`}>
                    {group.name}
                  </span>
                  {lastMsg && (
                    <span className="text-base-content/35 text-[10px] flex-shrink-0 ml-1">
                      {formatTime(lastMsg.createdAt)}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-base-content/45 text-xs truncate">{preview}</p>
                  {group.unreadCount > 0 && (
                    <span className="badge-unread ml-1">{group.unreadCount > 99 ? "99+" : group.unreadCount}</span>
                  )}
                </div>
              </div>
            </button>
          );
        })
      )}

      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
