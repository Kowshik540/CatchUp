import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  // ── Tabs ────────────────────────────────────────────────────────────────────
  activeTab: "chats", // "chats" | "contacts" | "groups" | "status"
  setActiveTab: (tab) => set({ activeTab: tab }),

  // ── Sound ───────────────────────────────────────────────────────────────────
  isSoundEnabled: JSON.parse(localStorage.getItem("isSoundEnabled")) === true,
  toggleSound: () => {
    const next = !get().isSoundEnabled;
    localStorage.setItem("isSoundEnabled", next);
    set({ isSoundEnabled: next });
  },

  // ── Selected conversation ───────────────────────────────────────────────────
  selectedUser: null,       // 1-on-1 chat user
  selectedGroup: null,      // group chat
  setSelectedUser: (user) => {
    set((state) => ({
      selectedUser: user,
      selectedGroup: null,
      typingUsers: {},
      replyingTo: null,
      chats: user
        ? state.chats.map((c) => (c._id === user._id ? { ...c, unreadCount: 0 } : c))
        : state.chats,
    }));
  },
  setSelectedGroup: (group) => {
    set((state) => ({
      selectedGroup: group,
      selectedUser: null,
      typingUsers: {},
      replyingTo: null,
      groups: group
        ? state.groups.map((g) => (g._id === group._id ? { ...g, unreadCount: 0 } : g))
        : state.groups,
    }));
  },

  // ── Reply-to ────────────────────────────────────────────────────────────────
  replyingTo: null,
  setReplyingTo: (msg) => set({ replyingTo: msg }),

  // ── Chats list ───────────────────────────────────────────────────────────────
  chats: [],
  isChatsLoading: false,
  getChatPartners: async () => {
    set({ isChatsLoading: true });
    try {
      const res = await axiosInstance.get("/messages/chats");
      set({ chats: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load chats");
    } finally {
      set({ isChatsLoading: false });
    }
  },

  // ── Groups ──────────────────────────────────────────────────────────────────
  groups: [],
  isGroupsLoading: false,
  getGroups: async () => {
    set({ isGroupsLoading: true });
    try {
      const res = await axiosInstance.get("/groups");
      set({ groups: res.data });
    } catch (error) {
      console.error("Failed to load groups:", error);
    } finally {
      set({ isGroupsLoading: false });
    }
  },
  createGroup: async (data) => {
    try {
      const res = await axiosInstance.post("/groups", data);
      set({ groups: [res.data, ...get().groups] });
      toast.success("Group created");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create group");
      return null;
    }
  },
  updateGroup: async (groupId, data) => {
    try {
      const res = await axiosInstance.patch(`/groups/${groupId}`, data);
      set({
        groups: get().groups.map((g) => (g._id === groupId ? res.data : g)),
        selectedGroup: get().selectedGroup?._id === groupId ? res.data : get().selectedGroup,
      });
      toast.success("Group updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update group");
    }
  },

  // ── Messages ─────────────────────────────────────────────────────────────────
  messages: [],
  isMessagesLoading: false,
  typingUsers: {},

  getMessages: async (contactId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${contactId}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  getGroupMessages: async (groupId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/group/${groupId}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser, selectedGroup, messages, replyingTo } = get();
    const { authUser } = useAuthStore.getState();

    const tempId = `temp-${Date.now()}`;
    const optimistic = {
      _id: tempId,
      senderId: authUser._id,
      receiverId: selectedUser?._id,
      groupId: selectedGroup?._id,
      ...messageData,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
      replyTo: replyingTo,
    };

    set({ messages: [...messages, optimistic], replyingTo: null });

    try {
      const url = selectedGroup
        ? `/messages/group/${selectedGroup._id}`
        : `/messages/${selectedUser._id}`;

      const payload = { ...messageData, replyTo: replyingTo?._id };
      const res = await axiosInstance.post(url, payload);
      set({ messages: get().messages.map((m) => (m._id === tempId ? res.data : m)) });
    } catch (error) {
      set({ messages });
      toast.error(error.response?.data?.message || "Failed to send");
    }
  },

  editMessage: async (messageId, text) => {
    try {
      const res = await axiosInstance.patch(`/messages/${messageId}/edit`, { text });
      set({
        messages: get().messages.map((m) =>
          m._id === messageId ? { ...m, text: res.data.text, isEdited: true, editedAt: res.data.editedAt } : m
        ),
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to edit");
    }
  },

  deleteMessage: async (messageId, deleteForEveryone = false) => {
    try {
      await axiosInstance.delete(`/messages/${messageId}`, { data: { deleteForEveryone } });
      if (deleteForEveryone) {
        set({
          messages: get().messages.map((m) =>
            m._id === messageId ? { ...m, deletedForEveryone: true, text: null, image: null, document: null, audio: null } : m
          ),
        });
      } else {
        set({ messages: get().messages.filter((m) => m._id !== messageId) });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete");
    }
  },

  reactToMessage: async (messageId, emoji) => {
    try {
      const res = await axiosInstance.patch(`/messages/${messageId}/react`, { emoji });
      set({
        messages: get().messages.map((m) =>
          m._id === messageId ? { ...m, reactions: res.data } : m
        ),
      });
    } catch (error) {
      toast.error("Failed to react");
    }
  },

  starMessage: async (messageId) => {
    try {
      const res = await axiosInstance.patch(`/messages/${messageId}/star`);
      const { authUser } = useAuthStore.getState();
      set({
        messages: get().messages.map((m) => {
          if (m._id !== messageId) return m;
          const isStarred = res.data.starred;
          return {
            ...m,
            starredBy: isStarred
              ? [...(m.starredBy || []), authUser._id]
              : (m.starredBy || []).filter((id) => id !== authUser._id),
          };
        }),
      });
      toast.success(res.data.starred ? "Message starred" : "Star removed");
    } catch (error) {
      toast.error("Failed to star message");
    }
  },

  // Starred messages
  starredMessages: [],
  isStarredLoading: false,
  getStarredMessages: async () => {
    set({ isStarredLoading: true });
    try {
      const res = await axiosInstance.get("/messages/starred");
      set({ starredMessages: res.data });
    } catch (error) {
      toast.error("Failed to load starred messages");
    } finally {
      set({ isStarredLoading: false });
    }
  },

  // Search messages
  searchResults: [],
  isSearching: false,
  searchMessages: async (query, contactId = null) => {
    if (!query?.trim()) { set({ searchResults: [] }); return; }
    set({ isSearching: true });
    try {
      const params = new URLSearchParams({ q: query });
      if (contactId) params.append("contactId", contactId);
      const res = await axiosInstance.get(`/messages/search?${params}`);
      set({ searchResults: res.data });
    } catch {
      set({ searchResults: [] });
    } finally {
      set({ isSearching: false });
    }
  },
  clearSearch: () => set({ searchResults: [], isSearching: false }),

  // ── Socket subscriptions ──────────────────────────────────────────────────
  subscribeToMessages: () => {
    const { selectedUser, selectedGroup, isSoundEnabled } = get();
    if (!selectedUser && !selectedGroup) return;

    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.on("newMessage", (newMessage) => {
      const isFromSelected = newMessage.senderId === selectedUser?._id ||
        newMessage.senderId?._id === selectedUser?._id;
      if (!isFromSelected) {
        // Badge update
        set({
          chats: get().chats.map((c) =>
            c._id === (newMessage.senderId?._id || newMessage.senderId)
              ? { ...c, unreadCount: (c.unreadCount || 0) + 1, lastMessage: newMessage }
              : c
          ),
        });
        if (isSoundEnabled) playNotificationSound();
        return;
      }
      set({ messages: [...get().messages, newMessage] });
      if (isSoundEnabled) playNotificationSound();
      axiosInstance.get(`/messages/${selectedUser._id}`).catch(() => {});
    });

    socket.on("newGroupMessage", ({ groupId, message }) => {
      if (groupId === selectedGroup?._id) {
        set({ messages: [...get().messages, message] });
        if (isSoundEnabled) playNotificationSound();
      } else {
        set({
          groups: get().groups.map((g) =>
            g._id === groupId
              ? { ...g, unreadCount: (g.unreadCount || 0) + 1, lastMessage: message }
              : g
          ),
        });
        if (isSoundEnabled) playNotificationSound();
      }
    });

    socket.on("messagesRead", ({ messageIds }) => {
      set({
        messages: get().messages.map((m) =>
          messageIds.includes(m._id?.toString())
            ? { ...m, readAt: new Date().toISOString() }
            : m
        ),
      });
    });

    socket.on("messagesDelivered", ({ to }) => {
      const { authUser } = useAuthStore.getState();
      if (to?.toString() !== selectedUser?._id?.toString()) return;
      set({
        messages: get().messages.map((m) =>
          (m.senderId === authUser._id || m.senderId?._id === authUser._id) && !m.deliveredAt
            ? { ...m, deliveredAt: new Date().toISOString() }
            : m
        ),
      });
    });

    socket.on("messageDeleted", ({ messageId, deletedForEveryone }) => {
      if (deletedForEveryone) {
        set({
          messages: get().messages.map((m) =>
            m._id === messageId
              ? { ...m, deletedForEveryone: true, text: null, image: null, document: null, audio: null }
              : m
          ),
        });
      }
    });

    socket.on("messageEdited", ({ messageId, text, editedAt }) => {
      set({
        messages: get().messages.map((m) =>
          m._id === messageId ? { ...m, text, isEdited: true, editedAt } : m
        ),
      });
    });

    socket.on("messageReaction", ({ messageId, reactions }) => {
      set({
        messages: get().messages.map((m) =>
          m._id === messageId ? { ...m, reactions } : m
        ),
      });
    });

    socket.on("typing", ({ from }) => {
      if (from === selectedUser?._id) {
        set({ typingUsers: { ...get().typingUsers, [from]: true } });
      }
    });

    socket.on("stopTyping", ({ from }) => {
      const next = { ...get().typingUsers };
      delete next[from];
      set({ typingUsers: next });
    });

    socket.on("groupTyping", ({ from, groupId }) => {
      if (groupId === selectedGroup?._id) {
        set({ typingUsers: { ...get().typingUsers, [from]: true } });
      }
    });

    socket.on("groupStopTyping", ({ from, groupId }) => {
      if (groupId === selectedGroup?._id) {
        const next = { ...get().typingUsers };
        delete next[from];
        set({ typingUsers: next });
      }
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    ["newMessage", "newGroupMessage", "messagesRead", "messagesDelivered", "messageDeleted",
      "messageEdited", "messageReaction", "typing", "stopTyping", "groupTyping", "groupStopTyping"
    ].forEach((ev) => socket.off(ev));
  },

  // ── Contacts ──────────────────────────────────────────────────────────────
  contacts: [],
  isContactsLoading: false,
  pendingRequests: [],
  isPendingLoading: false,
  pendingRequestsCount: 0,

  getContacts: async () => {
    set({ isContactsLoading: true });
    try {
      const res = await axiosInstance.get("/contacts");
      set({ contacts: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load contacts");
    } finally {
      set({ isContactsLoading: false });
    }
  },

  getPendingRequests: async () => {
    set({ isPendingLoading: true });
    try {
      const res = await axiosInstance.get("/contacts/requests");
      set({ pendingRequests: res.data, pendingRequestsCount: res.data.length });
    } catch { /* silent */ } finally {
      set({ isPendingLoading: false });
    }
  },

  acceptRequest: async (senderId) => {
    try {
      await axiosInstance.patch(`/contacts/accept/${senderId}`);
      set({
        pendingRequests: get().pendingRequests.filter((r) => r.senderId._id !== senderId),
        pendingRequestsCount: Math.max(0, get().pendingRequestsCount - 1),
      });
      toast.success("Contact request accepted");
      get().getContacts();
      get().getChatPartners();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to accept");
    }
  },

  rejectRequest: async (senderId) => {
    try {
      await axiosInstance.patch(`/contacts/reject/${senderId}`);
      set({
        pendingRequests: get().pendingRequests.filter((r) => r.senderId._id !== senderId),
        pendingRequestsCount: Math.max(0, get().pendingRequestsCount - 1),
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reject");
    }
  },

  sendContactRequest: async (userId) => {
    try {
      await axiosInstance.post(`/contacts/request/${userId}`);
      toast.success("Contact request sent");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send request");
    }
  },

  // ── Status ────────────────────────────────────────────────────────────────
  statuses: [],
  isStatusLoading: false,
  getStatuses: async () => {
    set({ isStatusLoading: true });
    try {
      const res = await axiosInstance.get("/status");
      set({ statuses: res.data });
    } catch { /* silent */ } finally {
      set({ isStatusLoading: false });
    }
  },
  createStatus: async (data) => {
    try {
      await axiosInstance.post("/status", data);
      toast.success("Status posted");
      get().getStatuses();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post status");
    }
  },
  viewStatus: async (statusId) => {
    try {
      await axiosInstance.patch(`/status/${statusId}/view`);
    } catch { /* silent */ }
  },
  deleteStatus: async (statusId) => {
    try {
      await axiosInstance.delete(`/status/${statusId}`);
      set({ statuses: get().statuses.filter((s) => !s.statuses.some((st) => st._id === statusId)) });
      toast.success("Status deleted");
      get().getStatuses();
    } catch (error) {
      toast.error("Failed to delete status");
    }
  },

  // ── Contact socket events ─────────────────────────────────────────────────
  subscribeToContactEvents: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.on("contactRequest", ({ from }) => {
      set({ pendingRequestsCount: get().pendingRequestsCount + 1 });
      toast(`${from.fullName} sent you a contact request`, { duration: 4000, icon: "👤" });
      get().getPendingRequests();
    });

    socket.on("contactAccepted", ({ by }) => {
      toast.success(`${by.fullName} accepted your contact request`);
      get().getContacts();
      get().getChatPartners();
    });

    socket.on("newStatus", () => {
      get().getStatuses();
    });

    socket.on("groupCreated", (group) => {
      set({ groups: [group, ...get().groups] });
      toast(`You were added to "${group.name}"`, { icon: "👥" });
    });

    socket.on("groupUpdated", (group) => {
      set({
        groups: get().groups.map((g) => (g._id === group._id ? group : g)),
        selectedGroup: get().selectedGroup?._id === group._id ? group : get().selectedGroup,
      });
    });

    socket.on("removedFromGroup", ({ groupId }) => {
      set({
        groups: get().groups.filter((g) => g._id !== groupId),
        selectedGroup: get().selectedGroup?._id === groupId ? null : get().selectedGroup,
        messages: get().selectedGroup?._id === groupId ? [] : get().messages,
      });
      toast("You were removed from a group", { icon: "🚪" });
    });
  },

  unsubscribeFromContactEvents: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    ["contactRequest", "contactAccepted", "newStatus", "groupCreated", "groupUpdated", "removedFromGroup"]
      .forEach((ev) => socket.off(ev));
  },
}));

function playNotificationSound() {
  const notif = new Audio("/sounds/notification.mp3");
  notif.currentTime = 0;
  notif.play().catch(() => {});
}
