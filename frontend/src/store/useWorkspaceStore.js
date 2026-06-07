import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";

export const useWorkspaceStore = create((set, get) => ({
  // ── Workspaces ─────────────────────────────────────────────────────────────
  workspaces: [],
  isWorkspacesLoading: false,
  activeWorkspace: null,

  getWorkspaces: async () => {
    set({ isWorkspacesLoading: true });
    try {
      const res = await axiosInstance.get("/workspaces");
      set({ workspaces: res.data });
    } catch {
      /* silent */
    } finally {
      set({ isWorkspacesLoading: false });
    }
  },

  createWorkspace: async (data) => {
    try {
      const res = await axiosInstance.post("/workspaces", data);
      set({ workspaces: [res.data.workspace, ...get().workspaces] });
      toast.success("Workspace created!");
      return res.data.workspace;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create workspace");
      return null;
    }
  },

  joinWorkspace: async (inviteCode) => {
    try {
      const res = await axiosInstance.post(`/workspaces/join/${inviteCode}`);
      set({ workspaces: [...get().workspaces, res.data] });
      toast.success(`Joined ${res.data.name}!`);
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid invite code");
      return null;
    }
  },

  setActiveWorkspace: async (workspace) => {
    set({ activeWorkspace: workspace, channels: [], activeChannel: null, messages: [] });
    if (workspace) {
      await get().getChannels(workspace._id);
    }
  },

  updateWorkspace: async (workspaceId, data) => {
    try {
      const res = await axiosInstance.patch(`/workspaces/${workspaceId}`, data);
      set({
        workspaces: get().workspaces.map((w) => (w._id === workspaceId ? res.data : w)),
        activeWorkspace: get().activeWorkspace?._id === workspaceId ? res.data : get().activeWorkspace,
      });
      toast.success("Workspace updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update");
    }
  },

  regenerateInviteCode: async (workspaceId) => {
    try {
      const res = await axiosInstance.post(`/workspaces/${workspaceId}/regenerate-invite`);
      set({
        workspaces: get().workspaces.map((w) =>
          w._id === workspaceId ? { ...w, inviteCode: res.data.inviteCode } : w
        ),
        activeWorkspace: get().activeWorkspace?._id === workspaceId
          ? { ...get().activeWorkspace, inviteCode: res.data.inviteCode }
          : get().activeWorkspace,
      });
      return res.data.inviteCode;
    } catch (error) {
      toast.error("Failed to regenerate invite code");
    }
  },

  // ── Channels ───────────────────────────────────────────────────────────────
  channels: [],
  isChannelsLoading: false,
  activeChannel: null,

  getChannels: async (workspaceId) => {
    set({ isChannelsLoading: true });
    try {
      const res = await axiosInstance.get(`/workspaces/${workspaceId}/channels`);
      set({ channels: res.data });
    } catch {
      /* silent */
    } finally {
      set({ isChannelsLoading: false });
    }
  },

  setActiveChannel: async (channel) => {
    set({ activeChannel: channel, messages: [], threadOpen: null });
    if (channel) {
      await get().getChannelMessages(channel.workspaceId || get().activeWorkspace?._id, channel._id);
    }
  },

  createChannel: async (workspaceId, data) => {
    try {
      const res = await axiosInstance.post(`/workspaces/${workspaceId}/channels`, data);
      set({ channels: [...get().channels, res.data] });
      toast.success(`#${res.data.name} created`);
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create channel");
      return null;
    }
  },

  deleteChannel: async (workspaceId, channelId) => {
    try {
      await axiosInstance.delete(`/workspaces/${workspaceId}/channels/${channelId}`);
      set({
        channels: get().channels.filter((c) => c._id !== channelId),
        activeChannel: get().activeChannel?._id === channelId ? null : get().activeChannel,
        messages: get().activeChannel?._id === channelId ? [] : get().messages,
      });
      toast.success("Channel deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete");
    }
  },

  // ── Messages ───────────────────────────────────────────────────────────────
  messages: [],
  isMessagesLoading: false,
  hasMoreMessages: true,

  getChannelMessages: async (workspaceId, channelId, before = null) => {
    set({ isMessagesLoading: true });
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (before) params.set("before", before);
      const res = await axiosInstance.get(`/workspaces/${workspaceId}/channels/${channelId}/messages?${params}`);
      const msgs = res.data;
      if (before) {
        set({ messages: [...msgs, ...get().messages], hasMoreMessages: msgs.length === 50 });
      } else {
        set({ messages: msgs, hasMoreMessages: msgs.length === 50 });
      }
    } catch {
      /* silent */
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  loadMoreMessages: async () => {
    const { messages, activeWorkspace, activeChannel, hasMoreMessages, isMessagesLoading } = get();
    if (!hasMoreMessages || isMessagesLoading || messages.length === 0) return;
    const oldest = messages[0];
    await get().getChannelMessages(activeWorkspace._id, activeChannel._id, oldest.createdAt);
  },

  sendChannelMessage: async (messageData) => {
    const { activeWorkspace, activeChannel } = get();
    if (!activeWorkspace || !activeChannel) return;

    const { authUser } = useAuthStore.getState();
    const tempId = `temp-${Date.now()}`;

    const optimistic = {
      _id: tempId,
      ...messageData,
      senderId: { _id: authUser._id, fullName: authUser.fullName, profilePic: authUser.profilePic },
      channelId: activeChannel._id,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
    };

    set({ messages: [...get().messages, optimistic], replyingTo: null });

    try {
      const url = `/workspaces/${activeWorkspace._id}/channels/${activeChannel._id}/messages`;
      const res = await axiosInstance.post(url, messageData);
      set({ messages: get().messages.map((m) => (m._id === tempId ? res.data : m)) });
    } catch (error) {
      set({ messages: get().messages.filter((m) => m._id !== tempId) });
      toast.error(error.response?.data?.message || "Failed to send");
    }
  },

  reactToMessage: async (messageId, emoji) => {
    const { activeWorkspace, activeChannel } = get();
    if (!activeWorkspace || !activeChannel) return;
    try {
      const res = await axiosInstance.patch(
        `/workspaces/${activeWorkspace._id}/channels/${activeChannel._id}/messages/${messageId}/react`,
        { emoji }
      );
      set({
        messages: get().messages.map((m) =>
          m._id === messageId ? { ...m, reactions: res.data } : m
        ),
      });
    } catch {
      toast.error("Failed to react");
    }
  },

  deleteMessage: async (messageId) => {
    const { activeWorkspace, activeChannel } = get();
    if (!activeWorkspace || !activeChannel) return;
    try {
      await axiosInstance.delete(
        `/workspaces/${activeWorkspace._id}/channels/${activeChannel._id}/messages/${messageId}`,
        { data: { deleteForEveryone: true } }
      );
      set({
        messages: get().messages.map((m) =>
          m._id === messageId ? { ...m, deletedForEveryone: true, text: null } : m
        ),
      });
    } catch {
      toast.error("Failed to delete");
    }
  },

  // ── Reply-to ───────────────────────────────────────────────────────────────
  replyingTo: null,
  setReplyingTo: (msg) => set({ replyingTo: msg }),

  // ── Thread ─────────────────────────────────────────────────────────────────
  threadOpen: null, // { parent, replies }
  isThreadLoading: false,

  openThread: async (messageId) => {
    const { activeWorkspace, activeChannel } = get();
    if (!activeWorkspace || !activeChannel) return;
    set({ isThreadLoading: true });
    try {
      const res = await axiosInstance.get(
        `/workspaces/${activeWorkspace._id}/channels/${activeChannel._id}/messages/${messageId}/thread`
      );
      set({ threadOpen: res.data });
    } catch {
      toast.error("Failed to load thread");
    } finally {
      set({ isThreadLoading: false });
    }
  },

  closeThread: () => set({ threadOpen: null }),

  sendThreadReply: async (threadId, messageData) => {
    const { activeWorkspace, activeChannel, threadOpen } = get();
    if (!activeWorkspace || !activeChannel) return;
    try {
      const res = await axiosInstance.post(
        `/workspaces/${activeWorkspace._id}/channels/${activeChannel._id}/messages`,
        { ...messageData, threadId }
      );
      if (threadOpen) {
        set({
          threadOpen: {
            ...threadOpen,
            replies: [...threadOpen.replies, res.data],
            parent: { ...threadOpen.parent, replyCount: (threadOpen.parent.replyCount || 0) + 1 },
          },
          messages: get().messages.map((m) =>
            m._id === threadId ? { ...m, replyCount: (m.replyCount || 0) + 1 } : m
          ),
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reply");
    }
  },

  // ── Analytics ──────────────────────────────────────────────────────────────
  analytics: null,
  isAnalyticsLoading: false,

  getAnalytics: async (workspaceId) => {
    set({ isAnalyticsLoading: true });
    try {
      const res = await axiosInstance.get(`/workspaces/${workspaceId}/analytics`);
      set({ analytics: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load analytics");
    } finally {
      set({ isAnalyticsLoading: false });
    }
  },

  // ── Socket subscriptions ───────────────────────────────────────────────────
  subscribeToWorkspace: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.on("newChannelMessage", ({ workspaceId, channelId, message }) => {
      const { activeWorkspace, activeChannel, isSoundEnabled } = get();
      if (workspaceId !== activeWorkspace?._id) return;

      if (channelId === activeChannel?._id && !message.threadId) {
        set({ messages: [...get().messages, message] });
      } else {
        // Update channel unread badge
        set({
          channels: get().channels.map((c) =>
            c._id === channelId ? { ...c, unreadCount: (c.unreadCount || 0) + 1 } : c
          ),
        });
      }
    });

    socket.on("channelCreated", ({ workspaceId, channel }) => {
      if (workspaceId !== get().activeWorkspace?._id) return;
      set({ channels: [...get().channels, channel] });
    });

    socket.on("channelDeleted", ({ workspaceId, channelId }) => {
      if (workspaceId !== get().activeWorkspace?._id) return;
      set({
        channels: get().channels.filter((c) => c._id !== channelId),
        activeChannel: get().activeChannel?._id === channelId ? null : get().activeChannel,
      });
    });

    socket.on("channelMessageReaction", ({ workspaceId, channelId, messageId, reactions }) => {
      if (workspaceId !== get().activeWorkspace?._id || channelId !== get().activeChannel?._id) return;
      set({
        messages: get().messages.map((m) => (m._id === messageId ? { ...m, reactions } : m)),
      });
    });

    socket.on("channelMessageDeleted", ({ workspaceId, channelId, messageId }) => {
      if (workspaceId !== get().activeWorkspace?._id) return;
      set({
        messages: get().messages.map((m) =>
          m._id === messageId ? { ...m, deletedForEveryone: true, text: null } : m
        ),
      });
    });

    socket.on("workspaceUpdated", (workspace) => {
      set({
        workspaces: get().workspaces.map((w) => (w._id === workspace._id ? workspace : w)),
        activeWorkspace: get().activeWorkspace?._id === workspace._id ? workspace : get().activeWorkspace,
      });
    });

    socket.on("removedFromWorkspace", ({ workspaceId }) => {
      set({
        workspaces: get().workspaces.filter((w) => w._id !== workspaceId),
        activeWorkspace: get().activeWorkspace?._id === workspaceId ? null : get().activeWorkspace,
      });
      toast("You were removed from a workspace", { icon: "🚪" });
    });
  },

  unsubscribeFromWorkspace: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    [
      "newChannelMessage", "channelCreated", "channelDeleted",
      "channelMessageReaction", "channelMessageDeleted",
      "workspaceUpdated", "removedFromWorkspace",
    ].forEach((ev) => socket.off(ev));
  },
}));
