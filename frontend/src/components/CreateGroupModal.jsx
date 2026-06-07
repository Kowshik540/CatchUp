import { useState } from "react";
import { XIcon, LoaderIcon, UsersIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

function CreateGroupModal({ onClose }) {
  const { contacts, createGroup, setSelectedGroup } = useChatStore();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const toggleMember = (id) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim() || selectedMembers.length === 0) return;
    setIsCreating(true);
    const group = await createGroup({
      name: name.trim(),
      description: description.trim(),
      memberIds: selectedMembers,
      avatar: avatarPreview,
    });
    setIsCreating(false);
    if (group) {
      setSelectedGroup(group);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
          <h3 className="text-slate-200 font-semibold">Create Group</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors">
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="p-5 space-y-4">
          {/* Avatar + Name */}
          <div className="flex items-center gap-4">
            <label className="w-14 h-14 rounded-full overflow-hidden bg-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors flex-shrink-0">
              {avatarPreview ? (
                <img src={avatarPreview} alt="" className="w-full h-full object-cover" />
              ) : (
                <UsersIcon className="w-6 h-6 text-slate-400" />
              )}
              <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Group name *"
              required
              maxLength={100}
              className="flex-1 bg-slate-700 border border-slate-600 rounded-xl px-4 py-2.5 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
          </div>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            maxLength={500}
            rows={2}
            className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-2.5 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none"
          />

          {/* Members */}
          <div>
            <p className="text-xs text-slate-400 mb-2">
              Add members ({selectedMembers.length} selected) *
            </p>
            <div className="max-h-52 overflow-y-auto space-y-1 border border-slate-700 rounded-xl p-2 bg-slate-700/30">
              {contacts.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No contacts to add</p>
              ) : (
                contacts.map((c) => (
                  <label key={c._id} className="flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-700 transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(c._id)}
                      onChange={() => toggleMember(c._id)}
                      className="accent-cyan-500 w-4 h-4"
                    />
                    <img src={c.profilePic || "/avatar.png"} className="w-8 h-8 rounded-full object-cover" alt="" />
                    <div>
                      <p className="text-sm text-slate-200">{c.fullName}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim() || selectedMembers.length === 0 || isCreating}
            className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-xl py-2.5 font-medium text-sm hover:from-cyan-600 hover:to-cyan-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {isCreating ? <LoaderIcon className="w-5 h-5 animate-spin mx-auto" /> : "Create Group"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGroupModal;
