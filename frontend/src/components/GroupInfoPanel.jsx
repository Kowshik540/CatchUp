import { useState, useRef } from "react";
import { XIcon, CrownIcon, TrashIcon, UserPlusIcon, ShieldIcon, CameraIcon, PencilIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export default function GroupInfoPanel({ onClose }) {
  const { selectedGroup, updateGroup, contacts, getGroups } = useChatStore();
  const { authUser } = useAuthStore();

  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(selectedGroup?.name || "");
  const [desc, setDesc] = useState(selectedGroup?.description || "");
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [selectedNewMembers, setSelectedNewMembers] = useState([]);
  const avatarRef = useRef(null);

  if (!selectedGroup) return null;

  const me = selectedGroup.members?.find((m) => {
    const uid = m.userId?._id || m.userId;
    return uid?.toString() === authUser._id;
  });
  const isAdmin = me?.role === "admin";

  const existingIds = new Set(
    selectedGroup.members.map((m) => (m.userId?._id || m.userId)?.toString())
  );
  const addableContacts = contacts.filter((c) => !existingIds.has(c._id));

  const handleSave = async () => {
    await updateGroup(selectedGroup._id, { name, description: desc });
    setEditMode(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => updateGroup(selectedGroup._id, { avatar: reader.result });
    reader.readAsDataURL(file);
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm("Remove this member?")) return;
    try {
      await axiosInstance.delete(`/groups/${selectedGroup._id}/members/${userId}`);
      getGroups();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove member");
    }
  };

  const handlePromote = async (userId) => {
    try {
      await axiosInstance.patch(`/groups/${selectedGroup._id}/members/${userId}/promote`);
      getGroups();
      toast.success("Promoted to admin");
    } catch {
      toast.error("Failed to promote");
    }
  };

  const handleLeave = async () => {
    if (!window.confirm("Leave this group?")) return;
    try {
      await axiosInstance.delete(`/groups/${selectedGroup._id}/members/${authUser._id}`);
      onClose();
    } catch (err) {
      toast.error("Failed to leave group");
    }
  };

  const handleAddMembers = async () => {
    if (!selectedNewMembers.length) return;
    try {
      await axiosInstance.post(`/groups/${selectedGroup._id}/members`, { userIds: selectedNewMembers });
      setSelectedNewMembers([]);
      setShowAddMembers(false);
      getGroups();
      toast.success("Members added");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add members");
    }
  };

  return (
    <div className="absolute inset-0 z-40 bg-base-100 flex flex-col animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-base-300/50 flex-shrink-0 bg-base-100/90 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="btn-ghost-sm">
            <XIcon className="w-5 h-5" />
          </button>
          <h3 className="text-base-content font-semibold">Group Info</h3>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Group avatar + name */}
        <div className="flex flex-col items-center gap-3 py-6 px-4 bg-base-200/30 border-b border-base-300/30">
          <div className="relative">
            <button
              disabled={!isAdmin}
              onClick={() => isAdmin && avatarRef.current?.click()}
              className="w-20 h-20 rounded-2xl overflow-hidden bg-base-300 relative group"
            >
              {selectedGroup.avatar ? (
                <img src={selectedGroup.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-base-content/50">
                  {selectedGroup.name[0].toUpperCase()}
                </div>
              )}
              {isAdmin && (
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <CameraIcon className="w-6 h-6 text-white" />
                </div>
              )}
            </button>
            <input type="file" accept="image/*" ref={avatarRef} onChange={handleAvatarChange} className="hidden" />
          </div>

          {editMode ? (
            <div className="w-full max-w-xs space-y-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-base-200 border border-base-300 rounded-xl px-3 py-2 text-base-content text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Group name"
              />
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full bg-base-200 border border-base-300 rounded-xl px-3 py-2 text-base-content text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none h-16"
                placeholder="Description"
              />
              <div className="flex gap-2">
                <button onClick={handleSave} className="flex-1 bg-primary text-white rounded-xl py-2 text-sm hover:bg-primary/80">Save</button>
                <button onClick={() => setEditMode(false)} className="flex-1 bg-base-300 text-base-content/70 rounded-xl py-2 text-sm hover:bg-base-300/80">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="flex items-center gap-2 justify-center">
                <h4 className="text-base-content font-semibold">{selectedGroup.name}</h4>
                {isAdmin && (
                  <button onClick={() => setEditMode(true)} className="text-base-content/40 hover:text-primary transition-colors">
                    <PencilIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {selectedGroup.description && (
                <p className="text-base-content/50 text-xs mt-1">{selectedGroup.description}</p>
              )}
              <p className="text-base-content/40 text-xs mt-1">{selectedGroup.members?.length} members</p>
            </div>
          )}
        </div>

        {/* Members list */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h5 className="text-base-content/70 text-xs font-semibold uppercase tracking-wide">
              Members ({selectedGroup.members?.length})
            </h5>
            {isAdmin && (
              <button
                onClick={() => setShowAddMembers((v) => !v)}
                className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium"
              >
                <UserPlusIcon className="w-3.5 h-3.5" />
                Add
              </button>
            )}
          </div>

          {/* Add members */}
          {showAddMembers && (
            <div className="mb-3 p-3 bg-base-200/60 rounded-xl border border-base-300/40">
              <p className="text-xs text-base-content/50 mb-2 font-medium">Select contacts to add:</p>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {addableContacts.length === 0 ? (
                  <p className="text-xs text-base-content/40 text-center py-3">No contacts to add</p>
                ) : addableContacts.map((c) => (
                  <label key={c._id} className="flex items-center gap-2.5 p-2 rounded-lg cursor-pointer hover:bg-base-300/40">
                    <input
                      type="checkbox"
                      checked={selectedNewMembers.includes(c._id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedNewMembers((p) => [...p, c._id]);
                        else setSelectedNewMembers((p) => p.filter((id) => id !== c._id));
                      }}
                      className="accent-primary"
                    />
                    <img src={c.profilePic || "/avatar.png"} className="w-7 h-7 rounded-full object-cover" alt="" />
                    <span className="text-xs text-base-content">{c.fullName}</span>
                  </label>
                ))}
              </div>
              {selectedNewMembers.length > 0 && (
                <button onClick={handleAddMembers} className="mt-2 w-full bg-primary text-white text-xs rounded-xl py-2 hover:bg-primary/80 font-medium">
                  Add {selectedNewMembers.length} member{selectedNewMembers.length > 1 ? "s" : ""}
                </button>
              )}
            </div>
          )}

          <div className="space-y-1">
            {selectedGroup.members?.map((m) => {
              const user = m.userId;
              if (!user) return null;
              const uid = user._id || user;
              const isMe = uid?.toString() === authUser._id;
              return (
                <div key={uid?.toString()} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-base-200/50 transition-colors">
                  <img src={user.profilePic || "/avatar.png"} className="w-9 h-9 rounded-full object-cover flex-shrink-0" alt="" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-base-content text-sm font-medium truncate">{user.fullName}</p>
                      {isMe && <span className="text-base-content/40 text-xs">(you)</span>}
                    </div>
                    <p className="text-base-content/40 text-xs truncate">{user.email}</p>
                  </div>
                  {m.role === "admin" && (
                    <span className="flex items-center gap-1 text-[10px] text-warning font-semibold bg-warning/10 px-2 py-0.5 rounded-full flex-shrink-0">
                      <CrownIcon className="w-3 h-3" /> Admin
                    </span>
                  )}
                  {isAdmin && !isMe && (
                    <div className="flex gap-1 flex-shrink-0">
                      {m.role !== "admin" && (
                        <button onClick={() => handlePromote(uid)} className="p-1.5 text-base-content/30 hover:text-warning transition-colors rounded-lg hover:bg-warning/10" title="Make admin">
                          <ShieldIcon className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button onClick={() => handleRemoveMember(uid)} className="p-1.5 text-base-content/30 hover:text-error transition-colors rounded-lg hover:bg-error/10" title="Remove">
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Leave button */}
        <div className="p-4 pt-0">
          <button
            onClick={handleLeave}
            className="w-full py-2.5 rounded-xl border border-error/30 text-error text-sm hover:bg-error/10 transition-colors font-medium"
          >
            Leave Group
          </button>
        </div>
      </div>
    </div>
  );
}
