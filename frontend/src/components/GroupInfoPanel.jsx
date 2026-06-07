import { useState, useRef } from "react";
import { XIcon, CrownIcon, TrashIcon, UserPlusIcon, ShieldIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

function GroupInfoPanel({ onClose }) {
  const { selectedGroup, updateGroup, contacts, setSelectedGroup } = useChatStore();
  const { authUser } = useAuthStore();
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(selectedGroup.name);
  const [desc, setDesc] = useState(selectedGroup.description || "");
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [selectedNewMembers, setSelectedNewMembers] = useState([]);
  const avatarRef = useRef(null);

  if (!selectedGroup) return null;

  const me = selectedGroup.members?.find((m) => {
    const uid = m.userId?._id || m.userId;
    return uid?.toString() === authUser._id;
  });
  const isAdmin = me?.role === "admin";

  const existingMemberIds = new Set(
    selectedGroup.members.map((m) => (m.userId?._id || m.userId)?.toString())
  );
  const addableContacts = contacts.filter((c) => !existingMemberIds.has(c._id));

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
    try {
      await axiosInstance.delete(`/groups/${selectedGroup._id}/members/${userId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove member");
    }
  };

  const handlePromote = async (userId) => {
    try {
      await axiosInstance.patch(`/groups/${selectedGroup._id}/members/${userId}/promote`);
    } catch (error) {
      toast.error("Failed to promote member");
    }
  };

  const handleLeave = async () => {
    try {
      await axiosInstance.delete(`/groups/${selectedGroup._id}/members/${authUser._id}`);
      onClose();
    } catch (error) {
      toast.error("Failed to leave group");
    }
  };

  const handleAddMembers = async () => {
    if (!selectedNewMembers.length) return;
    try {
      await axiosInstance.post(`/groups/${selectedGroup._id}/members`, { userIds: selectedNewMembers });
      setSelectedNewMembers([]);
      setShowAddMembers(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add members");
    }
  };

  return (
    <div className="absolute inset-0 z-40 bg-slate-900/95 backdrop-blur-sm flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50 flex-shrink-0">
        <h3 className="text-slate-200 font-semibold">Group Info</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
          <XIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-3">
          <button
            disabled={!isAdmin}
            onClick={() => isAdmin && avatarRef.current?.click()}
            className="w-20 h-20 rounded-full overflow-hidden bg-slate-700 relative group"
          >
            {selectedGroup.avatar ? (
              <img src={selectedGroup.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-slate-300">
                {selectedGroup.name[0].toUpperCase()}
              </div>
            )}
            {isAdmin && (
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-white text-[10px]">Change</span>
              </div>
            )}
          </button>
          <input type="file" accept="image/*" ref={avatarRef} onChange={handleAvatarChange} className="hidden" />

          {editMode ? (
            <div className="w-full space-y-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="Group name"
              />
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none h-20"
                placeholder="Group description"
              />
              <div className="flex gap-2">
                <button onClick={handleSave} className="flex-1 bg-cyan-500 text-white rounded-lg py-1.5 text-sm hover:bg-cyan-600 transition-colors">Save</button>
                <button onClick={() => setEditMode(false)} className="flex-1 bg-slate-700 text-slate-300 rounded-lg py-1.5 text-sm hover:bg-slate-600 transition-colors">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <h4 className="text-slate-200 font-medium">{selectedGroup.name}</h4>
              {selectedGroup.description && <p className="text-slate-400 text-xs mt-1">{selectedGroup.description}</p>}
              {isAdmin && (
                <button onClick={() => setEditMode(true)} className="mt-2 text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                  Edit group info
                </button>
              )}
            </div>
          )}
        </div>

        {/* Members */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h5 className="text-slate-300 text-sm font-medium">{selectedGroup.members?.length} Members</h5>
            {isAdmin && (
              <button
                onClick={() => setShowAddMembers((v) => !v)}
                className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300"
              >
                <UserPlusIcon className="w-3.5 h-3.5" />
                Add
              </button>
            )}
          </div>

          {/* Add members */}
          {showAddMembers && addableContacts.length > 0 && (
            <div className="mb-3 p-2 bg-slate-800/50 rounded-lg">
              <p className="text-xs text-slate-400 mb-2">Select contacts to add:</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {addableContacts.map((c) => (
                  <label key={c._id} className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-700">
                    <input
                      type="checkbox"
                      checked={selectedNewMembers.includes(c._id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedNewMembers((p) => [...p, c._id]);
                        else setSelectedNewMembers((p) => p.filter((id) => id !== c._id));
                      }}
                      className="accent-cyan-500"
                    />
                    <img src={c.profilePic || "/avatar.png"} className="w-6 h-6 rounded-full object-cover" alt="" />
                    <span className="text-xs text-slate-300">{c.fullName}</span>
                  </label>
                ))}
              </div>
              {selectedNewMembers.length > 0 && (
                <button onClick={handleAddMembers} className="mt-2 w-full bg-cyan-500 text-white text-xs rounded-lg py-1.5 hover:bg-cyan-600">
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
                <div key={uid} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-800/40 transition-colors">
                  <img src={user.profilePic || "/avatar.png"} className="w-8 h-8 rounded-full object-cover flex-shrink-0" alt="" />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-200 text-xs font-medium truncate">
                      {user.fullName} {isMe && <span className="text-slate-500">(you)</span>}
                    </p>
                    <p className="text-slate-500 text-[10px]">{user.email}</p>
                  </div>
                  {m.role === "admin" && (
                    <CrownIcon className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                  )}
                  {isAdmin && !isMe && (
                    <div className="flex gap-1">
                      {m.role !== "admin" && (
                        <button
                          onClick={() => handlePromote(uid)}
                          className="p-1 text-slate-500 hover:text-yellow-400 transition-colors"
                          title="Make admin"
                        >
                          <ShieldIcon className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleRemoveMember(uid)}
                        className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                        title="Remove"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Leave group */}
        <button
          onClick={handleLeave}
          className="w-full mt-4 py-2 rounded-lg border border-red-500/30 text-red-400 text-sm hover:bg-red-500/10 transition-colors"
        >
          Leave group
        </button>
      </div>
    </div>
  );
}

export default GroupInfoPanel;
