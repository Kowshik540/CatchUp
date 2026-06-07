import { useState } from "react";
import { XIcon, LoaderIcon, UsersIcon, CameraIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

export default function CreateGroupModal({ onClose }) {
  const { contacts, createGroup, setSelectedGroup } = useChatStore();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [step, setStep] = useState(1); // 1=members, 2=details

  const toggleMember = (id) =>
    setSelectedMembers((p) => p.includes(id) ? p.filter((m) => m !== id) : [...p, id]);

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
    if (group) { setSelectedGroup(group); onClose(); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-base-200 border border-base-300/60 rounded-2xl w-full max-w-md shadow-glass max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-base-300/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            {step === 2 && (
              <button onClick={() => setStep(1)} className="btn-ghost-sm -ml-1">
                <span className="text-base-content/60">←</span>
              </button>
            )}
            <h3 className="text-base-content font-semibold">
              {step === 1 ? "Add Members" : "Group Details"}
            </h3>
          </div>
          <button onClick={onClose} className="btn-ghost-sm">
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1 — select members */}
        {step === 1 && (
          <div className="flex flex-col flex-1 overflow-hidden">
            <div className="px-5 py-3 border-b border-base-300/30 flex-shrink-0">
              <p className="text-base-content/60 text-xs">
                Select members ({selectedMembers.length} selected)
              </p>
              {/* Selected chips */}
              {selectedMembers.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {contacts.filter((c) => selectedMembers.includes(c._id)).map((c) => (
                    <div key={c._id} className="flex items-center gap-1 bg-primary/15 text-primary text-xs px-2.5 py-1 rounded-full">
                      {c.fullName.split(" ")[0]}
                      <button onClick={() => toggleMember(c._id)} className="hover:text-error">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {contacts.length === 0 ? (
                <div className="text-center py-8 text-base-content/40 text-sm">No contacts to add</div>
              ) : (
                contacts.map((c) => (
                  <label key={c._id} className="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer hover:bg-base-300/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(c._id)}
                      onChange={() => toggleMember(c._id)}
                      className="accent-primary w-4 h-4 flex-shrink-0"
                    />
                    <img src={c.profilePic || "/avatar.png"} className="w-9 h-9 rounded-full object-cover" alt="" />
                    <div className="min-w-0">
                      <p className="text-base-content text-sm font-medium truncate">{c.fullName}</p>
                      <p className="text-base-content/40 text-xs truncate">{c.email}</p>
                    </div>
                  </label>
                ))
              )}
            </div>
            <div className="p-4 border-t border-base-300/30 flex-shrink-0">
              <button
                onClick={() => setStep(2)}
                disabled={selectedMembers.length === 0}
                className="btn-primary-grad w-full text-sm py-3 flex items-center justify-center gap-2"
              >
                Continue → Add {selectedMembers.length} member{selectedMembers.length !== 1 ? "s" : ""}
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — group details */}
        {step === 2 && (
          <form onSubmit={handleCreate} className="flex flex-col flex-1 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Avatar + Name row */}
              <div className="flex items-center gap-4">
                <label className="relative w-16 h-16 rounded-2xl overflow-hidden bg-base-300 flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0 group">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <UsersIcon className="w-7 h-7 text-base-content/30" />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <CameraIcon className="w-5 h-5 text-white" />
                  </div>
                  <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
                </label>
                <div className="flex-1">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Group name *"
                    required
                    maxLength={100}
                    className="w-full bg-base-100/60 border border-base-300/60 rounded-xl px-4 py-3 text-base-content placeholder-base-content/30 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Group description (optional)"
                maxLength={500}
                rows={3}
                className="w-full bg-base-100/60 border border-base-300/60 rounded-xl px-4 py-3 text-base-content placeholder-base-content/30 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <div className="p-4 border-t border-base-300/30 flex-shrink-0">
              <button
                type="submit"
                disabled={!name.trim() || selectedMembers.length === 0 || isCreating}
                className="btn-primary-grad w-full text-sm py-3 flex items-center justify-center gap-2"
              >
                {isCreating ? (
                  <LoaderIcon className="w-5 h-5 animate-spin" />
                ) : (
                  <>Create Group</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
