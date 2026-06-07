import { useState } from "react";
import { XIcon, CopyIcon, RefreshCwIcon, TrashIcon, ShieldIcon, CrownIcon } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";
import toast from "react-hot-toast";
import { axiosInstance } from "../../lib/axios";

export default function WorkspaceSettings({ onClose }) {
  const { activeWorkspace, updateWorkspace, regenerateInviteCode } = useWorkspaceStore();
  const { authUser } = useAuthStore();

  const [name, setName] = useState(activeWorkspace?.name || "");
  const [description, setDescription] = useState(activeWorkspace?.description || "");
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general"); // general | members | danger

  const members = activeWorkspace?.members || [];
  const myRole = members.find((m) => (m.userId?._id || m.userId)?.toString() === authUser?._id)?.role;

  const handleSave = async () => {
    setIsSaving(true);
    await updateWorkspace(activeWorkspace._id, { name, description });
    setIsSaving(false);
  };

  const handleCopyInvite = () => {
    const link = `${window.location.origin}/join/${activeWorkspace.inviteCode}`;
    navigator.clipboard.writeText(link);
    toast.success("Invite link copied!");
  };

  const handleRegen = async () => {
    const code = await regenerateInviteCode(activeWorkspace._id);
    if (code) toast.success("New invite code generated");
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await axiosInstance.patch(`/workspaces/${activeWorkspace._id}/members/${userId}/role`, { role });
      toast.success("Role updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update role");
    }
  };

  const ROLE_ICONS = { owner: CrownIcon, admin: ShieldIcon };
  const ROLE_COLORS = { owner: "text-warning", admin: "text-primary", moderator: "text-info", member: "text-base-content/40" };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-base-200 border border-base-300/60 rounded-2xl w-full max-w-lg shadow-glass max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-base-300/50 flex-shrink-0">
          <h3 className="text-base-content font-semibold">Workspace Settings</h3>
          <button onClick={onClose} className="btn-ghost-sm"><XIcon className="w-5 h-5" /></button>
        </div>

        {/* Tabs */}
        <div className="flex gap-0.5 px-4 pt-3 flex-shrink-0">
          {["general", "members", "invite"].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-4 py-2 text-sm rounded-lg font-medium capitalize transition-colors ${activeTab === t ? "bg-base-300/60 text-base-content" : "text-base-content/50 hover:text-base-content"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === "general" && (
            <div className="space-y-4">
              <div>
                <label className="label-auth">Workspace name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-base-100/60 border border-base-300/60 rounded-xl px-4 py-3 text-base-content text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="label-auth">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-base-100/60 border border-base-300/60 rounded-xl px-4 py-3 text-base-content text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="btn-primary-grad w-full py-2.5 text-sm flex items-center justify-center gap-2"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}

          {activeTab === "members" && (
            <div className="space-y-1">
              {members.map((m) => {
                const user = m.userId;
                if (!user) return null;
                const uid = user._id || user;
                const isMe = uid?.toString() === authUser._id;
                const RoleIcon = ROLE_ICONS[m.role];
                return (
                  <div key={uid?.toString()} className="flex items-center gap-3 p-3 rounded-xl hover:bg-base-300/30 transition-colors">
                    <img src={user.profilePic || "/avatar.png"} className="w-9 h-9 rounded-full object-cover flex-shrink-0" alt="" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base-content text-sm font-medium truncate">{user.fullName || "User"}</span>
                        {isMe && <span className="text-[10px] text-base-content/40">(you)</span>}
                      </div>
                      <span className={`text-[10px] font-semibold capitalize ${ROLE_COLORS[m.role] || ""}`}>
                        {m.role}
                      </span>
                    </div>
                    {myRole === "owner" && !isMe && m.role !== "owner" && (
                      <select
                        defaultValue={m.role}
                        onChange={(e) => handleRoleChange(uid, e.target.value)}
                        className="bg-base-300 border border-base-300/60 rounded-lg px-2 py-1 text-xs text-base-content focus:outline-none"
                      >
                        <option value="admin">Admin</option>
                        <option value="moderator">Moderator</option>
                        <option value="member">Member</option>
                      </select>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "invite" && (
            <div className="space-y-4">
              <div className="p-4 bg-base-300/30 rounded-2xl border border-base-300/40">
                <p className="text-xs text-base-content/50 mb-1 font-medium uppercase tracking-wide">Invite Code</p>
                <p className="text-2xl font-mono font-bold text-primary tracking-widest text-center py-2">
                  {activeWorkspace?.inviteCode}
                </p>
                <p className="text-xs text-base-content/40 text-center">Share this code for others to join</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleCopyInvite}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary/15 text-primary rounded-xl hover:bg-primary/25 transition-colors text-sm font-medium"
                >
                  <CopyIcon className="w-4 h-4" /> Copy Invite Link
                </button>
                <button
                  onClick={handleRegen}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-base-300/60 text-base-content/60 rounded-xl hover:bg-base-300 transition-colors text-sm"
                  title="Generate new code"
                >
                  <RefreshCwIcon className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-base-content/40 text-center">
                Regenerating the code will invalidate the old link.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
