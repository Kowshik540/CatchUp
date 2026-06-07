import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";
import {
  SearchIcon, UserPlusIcon, CheckIcon, XIcon,
  LoaderIcon, BellIcon, UserIcon,
} from "lucide-react";
import { axiosInstance } from "../lib/axios";

const SUB_TABS = [
  { id: "contacts", label: "My Contacts" },
  { id: "requests", label: "Requests" },
  { id: "search", label: "Add People" },
];

export default function ContactList({ onSelect }) {
  const {
    getContacts, contacts, isContactsLoading,
    setSelectedUser, setActiveTab,
    pendingRequests, pendingRequestsCount,
    getPendingRequests, isPendingLoading,
    acceptRequest, rejectRequest, sendContactRequest,
  } = useChatStore();
  const { onlineUsers } = useAuthStore();

  const [view, setView] = useState("contacts");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [requestSent, setRequestSent] = useState({});

  useEffect(() => {
    getContacts();
    getPendingRequests();
  }, [getContacts, getPendingRequests]);

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q.trim()) { setSearchResults([]); return; }
    setIsSearching(true);
    try {
      const res = await axiosInstance.get(`/contacts/search?query=${encodeURIComponent(q)}`);
      setSearchResults(res.data);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSendRequest = async (userId) => {
    await sendContactRequest(userId);
    setRequestSent((p) => ({ ...p, [userId]: true }));
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Sub-navigation */}
      <div className="flex gap-0.5 bg-base-200/60 border border-base-300/40 rounded-xl p-1">
        {SUB_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => { setView(t.id); if (t.id === "requests") getPendingRequests(); }}
            className={`relative flex-1 text-xs py-1.5 rounded-lg font-medium transition-all ${
              view === t.id
                ? "bg-primary/15 text-primary"
                : "text-base-content/50 hover:text-base-content"
            }`}
          >
            {t.label}
            {t.id === "requests" && pendingRequestsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {pendingRequestsCount > 9 ? "9+" : pendingRequestsCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── CONTACTS ───────────────────────────────────────────────── */}
      {view === "contacts" && (
        isContactsLoading ? <UsersLoadingSkeleton /> :
        contacts.length === 0 ? (
          <div className="text-center py-10">
            <UserIcon className="w-10 h-10 text-base-content/20 mx-auto mb-3" />
            <p className="text-base-content/50 text-sm mb-2">No contacts yet</p>
            <button onClick={() => setView("search")} className="text-primary text-xs hover:underline font-medium">
              Find people to add →
            </button>
          </div>
        ) : (
          contacts.map((c) => (
            <button
              key={c._id}
              onClick={() => { setSelectedUser(c); setActiveTab("chats"); onSelect?.(); }}
              className="sidebar-item group"
            >
              <div className={`avatar flex-shrink-0 ${onlineUsers.includes(c._id) ? "online" : "offline"}`}>
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <img src={c.profilePic || "/avatar.png"} alt={c.fullName} className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base-content text-sm font-medium truncate">{c.fullName}</p>
                <p className="text-base-content/45 text-xs truncate">{c.email}</p>
              </div>
              {onlineUsers.includes(c._id) && (
                <span className="w-1.5 h-1.5 rounded-full bg-success flex-shrink-0" />
              )}
            </button>
          ))
        )
      )}

      {/* ── REQUESTS ───────────────────────────────────────────────── */}
      {view === "requests" && (
        isPendingLoading ? <UsersLoadingSkeleton /> :
        pendingRequests.length === 0 ? (
          <div className="text-center py-10">
            <BellIcon className="w-10 h-10 text-base-content/20 mx-auto mb-3" />
            <p className="text-base-content/50 text-sm">No pending requests</p>
          </div>
        ) : (
          pendingRequests.map((req) => (
            <div key={req._id} className="flex items-center gap-3 p-3 bg-base-200/50 border border-base-300/30 rounded-xl animate-fade-in">
              <div className="avatar flex-shrink-0">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <img src={req.senderId.profilePic || "/avatar.png"} alt={req.senderId.fullName} className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base-content text-sm font-medium truncate">{req.senderId.fullName}</p>
                <p className="text-base-content/45 text-xs truncate">{req.senderId.email}</p>
              </div>
              <div className="flex gap-1.5 flex-shrink-0">
                <button
                  onClick={() => acceptRequest(req.senderId._id)}
                  className="p-1.5 bg-success/15 text-success rounded-xl hover:bg-success/25 transition-colors"
                  aria-label="Accept"
                  title="Accept"
                >
                  <CheckIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => rejectRequest(req.senderId._id)}
                  className="p-1.5 bg-error/10 text-error rounded-xl hover:bg-error/20 transition-colors"
                  aria-label="Decline"
                  title="Decline"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )
      )}

      {/* ── SEARCH / ADD ────────────────────────────────────────────── */}
      {view === "search" && (
        <>
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-base-content/30" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search by name or email..."
              className="w-full bg-base-200/60 border border-base-300/40 rounded-xl py-2.5 pl-8.5 pr-3 text-base-content text-sm placeholder-base-content/30 focus:outline-none focus:ring-1 focus:ring-primary/50"
              autoFocus
            />
          </div>

          {isSearching && (
            <div className="flex justify-center py-6">
              <LoaderIcon className="w-5 h-5 animate-spin text-primary" />
            </div>
          )}

          {!isSearching && searchQuery && searchResults.length === 0 && (
            <div className="text-center py-8 text-base-content/40 text-sm">No users found for "{searchQuery}"</div>
          )}

          <div className="space-y-1">
            {searchResults.map((user) => {
              const status = user.contactStatus;
              const alreadySent = requestSent[user._id];
              return (
                <div key={user._id} className="flex items-center gap-3 p-3 bg-base-200/40 border border-base-300/30 rounded-xl">
                  <div className="avatar flex-shrink-0">
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <img src={user.profilePic || "/avatar.png"} alt={user.fullName} className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base-content text-sm font-medium truncate">{user.fullName}</p>
                    <p className="text-base-content/45 text-xs truncate">{user.email}</p>
                  </div>
                  <div className="flex-shrink-0">
                    {status?.status === "accepted" ? (
                      <span className="text-xs text-success font-semibold px-2 py-1 bg-success/10 rounded-lg">Contact</span>
                    ) : status?.status === "pending" && status?.direction === "sent" ? (
                      <span className="text-xs text-base-content/40 px-2 py-1 bg-base-300/40 rounded-lg">Sent</span>
                    ) : status?.status === "pending" && status?.direction === "received" ? (
                      <button
                        onClick={() => acceptRequest(user._id)}
                        className="text-xs bg-primary/15 text-primary px-3 py-1.5 rounded-xl hover:bg-primary/25 transition-colors font-medium"
                      >
                        Accept
                      </button>
                    ) : alreadySent ? (
                      <span className="text-xs text-base-content/40 px-2 py-1 bg-base-300/40 rounded-lg">Sent</span>
                    ) : (
                      <button
                        onClick={() => handleSendRequest(user._id)}
                        className="p-2 bg-primary/15 text-primary rounded-xl hover:bg-primary/25 transition-colors"
                        aria-label="Add contact"
                        title="Send contact request"
                      >
                        <UserPlusIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
