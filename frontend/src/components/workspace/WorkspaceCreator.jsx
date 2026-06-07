import { useState } from "react";
import { XIcon, LoaderIcon, PlusIcon, LinkIcon } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";

export default function WorkspaceCreator({ onClose }) {
  const { createWorkspace, joinWorkspace, setActiveWorkspace } = useWorkspaceStore();
  const [mode, setMode] = useState("create"); // "create" | "join"
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [inviteCode, setInviteCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsLoading(true);
    const ws = await createWorkspace({ name, description, isPublic, avatar: avatarPreview });
    setIsLoading(false);
    if (ws) { setActiveWorkspace(ws); onClose(); }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setIsLoading(true);
    const ws = await joinWorkspace(inviteCode.trim());
    setIsLoading(false);
    if (ws) { setActiveWorkspace(ws); onClose(); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-base-200 border border-base-300/60 rounded-2xl w-full max-w-md shadow-glass">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-base-300/50">
          <h3 className="text-base-content font-semibold">
            {mode === "create" ? "Create Workspace" : "Join Workspace"}
          </h3>
          <button onClick={onClose} className="btn-ghost-sm"><XIcon className="w-5 h-5" /></button>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-1 m-4 bg-base-300/40 rounded-xl p-1">
          <button
            onClick={() => setMode("create")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === "create" ? "bg-base-100 text-base-content shadow-sm" : "text-base-content/50 hover:text-base-content"}`}
          >
            Create New
          </button>
          <button
            onClick={() => setMode("join")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === "join" ? "bg-base-100 text-base-content shadow-sm" : "text-base-content/50 hover:text-base-content"}`}
          >
            Join Existing
          </button>
        </div>

        <div className="px-5 pb-5">
          {mode === "create" ? (
            <form onSubmit={handleCreate} className="space-y-4">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <label className="w-16 h-16 rounded-2xl overflow-hidden bg-base-300 flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0 group relative">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl">🏢</span>
                  )}
                  <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
                </label>
                <div className="flex-1">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Workspace name *"
                    required
                    className="w-full bg-base-100/60 border border-base-300/60 rounded-xl px-4 py-3 text-base-content placeholder-base-content/30 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this workspace for? (optional)"
                rows={2}
                className="w-full bg-base-100/60 border border-base-300/60 rounded-xl px-4 py-3 text-base-content placeholder-base-content/30 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-primary w-4 h-4" />
                <div>
                  <p className="text-base-content text-sm font-medium">Public workspace</p>
                  <p className="text-base-content/40 text-xs">Anyone with the invite link can join</p>
                </div>
              </label>

              <button type="submit" disabled={!name.trim() || isLoading} className="btn-primary-grad w-full py-3 flex items-center justify-center gap-2 text-sm">
                {isLoading ? <LoaderIcon className="w-5 h-5 animate-spin" /> : <><PlusIcon className="w-4 h-4" />Create Workspace</>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4">
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <LinkIcon className="w-8 h-8 text-primary" />
                </div>
                <p className="text-base-content/60 text-sm">Enter the invite code shared by your workspace admin</p>
              </div>
              <input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Enter invite code..."
                required
                className="w-full bg-base-100/60 border border-base-300/60 rounded-xl px-4 py-3 text-base-content placeholder-base-content/30 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-center font-mono text-lg tracking-wider"
              />
              <button type="submit" disabled={!inviteCode.trim() || isLoading} className="btn-primary-grad w-full py-3 flex items-center justify-center gap-2 text-sm">
                {isLoading ? <LoaderIcon className="w-5 h-5 animate-spin" /> : "Join Workspace"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
