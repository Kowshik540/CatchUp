import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";
import { SearchIcon, UserPlusIcon, CheckIcon, XIcon, LoaderIcon, BellIcon } from "lucide-react";
import { axiosInstance } from "../lib/axios";

function ContactList() {
  const {
    getContacts,
    contacts,
    isContactsLoading,
    setSelectedUser,
    setActiveTab,
    pendingRequests,
    pendingRequestsCount,
    getPendingRequests,
    isPendingLoading,
    acceptRequest,
    rejectRequest,
    sendContactRequest,
  } = useChatStore();

  const { onlineUsers } = useAuthStore();
  const [view, setView] = useState("contacts"); // "contacts" | "requests" | "search"
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [requestSent, setRequestSent] = useState({}); // { userId: true }

  useEffect(() => {
    getContacts();
    getPendingRequests();
  }, [getContacts, getPendingRequests]);

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);

    if (!q.trim()) {
      setSearchResults([]);
      return;
    }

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
    setRequestSent((prev) => ({ ...prev, [userId]: true }));
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Sub-navigation */}
      <div className="flex gap-1 bg-slate-800/40 rounded-lg p-1">
        <button
          onClick={() => setView("contacts")}
          className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${
            view === "contacts" ? "bg-cyan-500/20 text-cyan-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Contacts
        </button>
        <button
          onClick={() => { setView("requests"); getPendingRequests(); }}
          className={`flex-1 text-xs py-1.5 rounded-md transition-colors relative ${
            view === "requests" ? "bg-cyan-500/20 text-cyan-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Requests
          {pendingRequestsCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[14px] h-[14px] flex items-center justify-center px-0.5">
              {pendingRequestsCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setView("search")}
          className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${
            view === "search" ? "bg-cyan-500/20 text-cyan-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Add
        </button>
      </div>

      {/* CONTACTS VIEW */}
      {view === "contacts" && (
        <>
          {isContactsLoading ? (
            <UsersLoadingSkeleton />
          ) : contacts.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              <UserPlusIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>No contacts yet</p>
              <button
                onClick={() => setView("search")}
                className="mt-2 text-cyan-400 hover:underline text-xs"
              >
                Find people to add
              </button>
            </div>
          ) : (
            contacts.map((contact) => (
              <button
                key={contact._id}
                onClick={() => {
                  setSelectedUser(contact);
                  setActiveTab("chats");
                }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-700/40 text-left transition-colors"
              >
                <div
                  className={`avatar flex-shrink-0 ${
                    onlineUsers.includes(contact._id) ? "online" : "offline"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <img
                      src={contact.profilePic || "/avatar.png"}
                      alt={contact.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-200 text-sm font-medium truncate">{contact.fullName}</p>
                  <p className="text-slate-500 text-xs truncate">{contact.email}</p>
                </div>
              </button>
            ))
          )}
        </>
      )}

      {/* REQUESTS VIEW */}
      {view === "requests" && (
        <>
          {isPendingLoading ? (
            <UsersLoadingSkeleton />
          ) : pendingRequests.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              <BellIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>No pending requests</p>
            </div>
          ) : (
            pendingRequests.map((req) => (
              <div
                key={req._id}
                className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-xl"
              >
                <div className="avatar flex-shrink-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <img
                      src={req.senderId.profilePic || "/avatar.png"}
                      alt={req.senderId.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-200 text-sm font-medium truncate">
                    {req.senderId.fullName}
                  </p>
                  <p className="text-slate-500 text-xs truncate">{req.senderId.email}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => acceptRequest(req.senderId._id)}
                    className="p-1.5 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors"
                    aria-label="Accept"
                  >
                    <CheckIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => rejectRequest(req.senderId._id)}
                    className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                    aria-label="Reject"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {/* SEARCH / ADD VIEW */}
      {view === "search" && (
        <>
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search by name or email..."
              className="w-full bg-slate-800/50 border border-slate-700/50 rounded-lg py-2 pl-9 pr-3 text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              autoFocus
            />
          </div>

          {isSearching && (
            <div className="flex justify-center py-4">
              <LoaderIcon className="w-5 h-5 animate-spin text-slate-500" />
            </div>
          )}

          {!isSearching && searchQuery && searchResults.length === 0 && (
            <p className="text-slate-500 text-sm text-center py-4">No users found</p>
          )}

          {searchResults.map((user) => {
            const status = user.contactStatus;
            const alreadySent = requestSent[user._id];

            return (
              <div
                key={user._id}
                className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-xl"
              >
                <div className="avatar flex-shrink-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <img
                      src={user.profilePic || "/avatar.png"}
                      alt={user.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-200 text-sm font-medium truncate">{user.fullName}</p>
                  <p className="text-slate-500 text-xs truncate">{user.email}</p>
                </div>

                <div className="flex-shrink-0">
                  {status?.status === "accepted" ? (
                    <span className="text-xs text-green-400 font-medium">Contact</span>
                  ) : status?.status === "pending" && status?.direction === "sent" ? (
                    <span className="text-xs text-slate-500">Pending</span>
                  ) : status?.status === "pending" && status?.direction === "received" ? (
                    <button
                      onClick={() => acceptRequest(user._id)}
                      className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded-lg hover:bg-cyan-500/30 transition-colors"
                    >
                      Accept
                    </button>
                  ) : alreadySent ? (
                    <span className="text-xs text-slate-500">Sent</span>
                  ) : (
                    <button
                      onClick={() => handleSendRequest(user._id)}
                      className="p-1.5 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-colors"
                      aria-label="Add contact"
                    >
                      <UserPlusIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

export default ContactList;
