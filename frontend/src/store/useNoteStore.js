import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useNoteStore = create((set, get) => ({
  notes: [],
  activeNote: null,
  isLoading: false,
  isSaving: false,

  getNotes: async (workspaceId = null) => {
    set({ isLoading: true });
    try {
      const params = workspaceId ? `?workspaceId=${workspaceId}` : "";
      const res = await axiosInstance.get(`/notes${params}`);
      set({ notes: res.data });
    } catch {
      /* silent */
    } finally {
      set({ isLoading: false });
    }
  },

  createNote: async (data = {}) => {
    try {
      const res = await axiosInstance.post("/notes", data);
      set({ notes: [res.data, ...get().notes], activeNote: res.data });
      return res.data;
    } catch {
      toast.error("Failed to create note");
      return null;
    }
  },

  setActiveNote: (note) => set({ activeNote: note }),

  updateNote: async (noteId, data) => {
    set({ isSaving: true });
    try {
      const res = await axiosInstance.patch(`/notes/${noteId}`, data);
      set({
        notes: get().notes.map((n) => (n._id === noteId ? res.data : n)),
        activeNote: get().activeNote?._id === noteId ? res.data : get().activeNote,
      });
    } catch {
      toast.error("Failed to save note");
    } finally {
      set({ isSaving: false });
    }
  },

  deleteNote: async (noteId) => {
    try {
      await axiosInstance.delete(`/notes/${noteId}`);
      set({
        notes: get().notes.filter((n) => n._id !== noteId),
        activeNote: get().activeNote?._id === noteId ? null : get().activeNote,
      });
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    }
  },
}));
