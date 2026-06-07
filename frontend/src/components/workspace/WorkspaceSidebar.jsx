import { useState } from "react";
import { Link } from "react-router";
import {
  HashIcon, VolumeIcon, MegaphoneIcon, PlusIcon, SettingsIcon,
  ChevronDownIcon, ChevronRightIcon, MessageCircleIcon,
  UsersIcon, BarChart2Icon, StickyNoteIcon, LogOutIcon,
} from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useThemeStore } from "../../store/useThemeStore";
import WorkspaceCreator from "./WorkspaceCreator";
import WorkspaceSettings from "./WorkspaceSettings";

const CHANNEL_TYPE_ICON = {
  text: HashIcon,
  announcement: MegaphoneIcon,
  voice: VolumeIcon,
};

function ChannelItem({ channel, isActive, onClick }) {
  const Icon = CHANNEL_TYPE_ICON[channel.type] || HashIcon;
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm transition-all group ${
        isActive
          ? "bg-base-300/70 text-base-content font-medium"
          : "text-base-content/50 hover:text-base-content hover:bg-base-300/40"
      }`}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span className="flex-1 truncate text-left">{channel.name}</span>
      {channel.unreadCount > 0 && !isActive && (
        <span className="badge-unread">{channel.unreadCount > 9 ? "9+" : channel.unreadCount}</span>
      )}
    </button>
  );
}

export default function WorkspaceSidebar({ onSelectChannel }) {
  const {
    workspaces, activeWorkspace, setActiveWorkspace,
    channels, activeChannel, setActiveChannel,
    createChannel,
  } = useWorkspaceStore();
  const { authUser, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [showWorkspaceSettings, setShowWorkspaceSettings] = useState(false);
  const [channelsExpanded, setChannelsExpanded] = useState(true);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelType, setNewChannelType] = useState("text");

  const myRole = activeWorkspace?.members?.find(
    (m) => (m.userId?._id || m.userId)?.toString() === authUser?._id
  )?.role;
  const isAdmin = ["owner", "admin"].includes(myRole);

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    const ch = await createChannel(activeWorkspace._id, { name: newChannelName.trim(), type: newChannelType });
    if (ch) {
      setShowCreateChannel(false);
      setNewChannelName("");
      setActiveChannel(ch);
      onSelectChannel?.();
    }
  };

  const handleSelectChannel = (ch) => {
    setActiveChannel(ch);
    onSelectChannel?.();
  };

  return (
    <div className="flex h-full w-full bg-base-200/40">
      {/* ── Workspace icon rail ──────────────────────────────────────── */}
      <div className="flex flex-col items-center py-3 gap-2 w-14 border-r border-base-300/40 flex-shrink-0 bg-base-200/60">
        {/* Go to chats */}
        <Link to="/" title="Direct Messages" className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center shadow-glow hover:shadow-glow-lg transition-shadow mb-2 flex-shrink-0">
          <MessageCircleIcon className="w-5 h-5 text-white" />
        </Link>

        {/* Workspace avatars */}
        {workspaces.map((ws) => (
          <button
            key={ws._id}
            title={ws.name}
            onClick={() => setActiveWorkspace(ws)}
            className={`w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center transition-all flex-shrink-0 ${
              activeWorkspace?._id === ws._id
                ? "ring-2 ring-primary shadow-glow"
                : "opacity-60 hover:opacity-100 hover:ring-2 hover:ring-base-300"
            }`}
          >
            {ws.avatar ? (
              <img src={ws.avatar} alt={ws.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-white font-bold text-sm">
                {ws.name[0].toUpperCase()}
              </div>
            )}
          </button>
        ))}

        {/* Create/join workspace */}
        <button
          title="Create or join workspace"
          onClick={() => setShowCreateWorkspace(true)}
          className="w-10 h-10 rounded-xl bg-base-300/60 border-2 border-dashed border-base-300 flex items-center justify-center text-base-content/40 hover:text-primary hover:border-primary transition-all"
        >
          <PlusIcon className="w-5 h-5" />
        </button>

        <div className="flex-1" />

        {/* Settings */}
        <Link to="/settings" title="Settings" className="w-10 h-10 rounded-xl flex items-center justify-center text-base-content/40 hover:text-base-content hover:bg-base-300/50 transition-all">
          <SettingsIcon className="w-4.5 h-4.5" />
        </Link>
      </div>

      {/* ── Channel list ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Workspace header */}
        {activeWorkspace ? (
          <>
            <button
              onClick={() => isAdmin && setShowWorkspaceSettings(true)}
              className="flex items-center justify-between px-3 py-3 border-b border-base-300/40 hover:bg-base-300/30 transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0">
                {activeWorkspace.avatar ? (
                  <img src={activeWorkspace.avatar} className="w-6 h-6 rounded-lg object-cover flex-shrink-0" alt="" />
                ) : (
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {activeWorkspace.name[0].toUpperCase()}
                  </div>
                )}
                <span className="text-base-content font-semibold text-sm truncate">{activeWorkspace.name}</span>
              </div>
              {isAdmin && <ChevronDownIcon className="w-4 h-4 text-base-content/40 flex-shrink-0" />}
            </button>

            {/* Quick actions */}
            <div className="flex gap-1 px-3 py-2 border-b border-base-300/30">
              {[
                { icon: UsersIcon, label: "Members", view: "members" },
                { icon: BarChart2Icon, label: "Analytics", view: "analytics" },
                { icon: StickyNoteIcon, label: "Notes", view: "notes" },
              ].map(({ icon: Icon, label, view }) => (
                <button
                  key={view}
                  title={label}
                  onClick={() => setActiveChannel({ _id: `__${view}`, type: view, name: label, workspaceId: activeWorkspace._id })}
                  className="flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-base-content/40 hover:text-base-content hover:bg-base-300/40 transition-all"
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[9px]">{label}</span>
                </button>
              ))}
            </div>

            {/* Channels */}
            <div className="flex-1 overflow-y-auto py-2 px-2">
              <div className="flex items-center justify-between mb-1 px-1">
                <button
                  onClick={() => setChannelsExpanded((v) => !v)}
                  className="flex items-center gap-1 text-[11px] text-base-content/40 uppercase tracking-wider font-semibold hover:text-base-content transition-colors"
                >
                  {channelsExpanded ? <ChevronDownIcon className="w-3 h-3" /> : <ChevronRightIcon className="w-3 h-3" />}
                  Channels
                </button>
                {isAdmin && (
                  <button
                    onClick={() => setShowCreateChannel((v) => !v)}
                    className="w-4 h-4 text-base-content/40 hover:text-primary transition-colors"
                    title="New channel"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Create channel form */}
              {showCreateChannel && (
                <form onSubmit={handleCreateChannel} className="mb-2 p-2 bg-base-300/30 rounded-xl space-y-2">
                  <input
                    autoFocus
                    value={newChannelName}
                    onChange={(e) => setNewChannelName(e.target.value)}
                    placeholder="channel-name"
                    className="w-full bg-base-100 border border-base-300 rounded-lg px-2 py-1.5 text-xs text-base-content focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <div className="flex gap-1">
                    {["text", "announcement", "voice"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setNewChannelType(t)}
                        className={`flex-1 text-[10px] py-1 rounded-lg capitalize transition-colors ${newChannelType === t ? "bg-primary/20 text-primary" : "bg-base-200 text-base-content/50 hover:bg-base-300"}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <button type="submit" className="flex-1 bg-primary text-white text-[10px] rounded-lg py-1 font-medium hover:bg-primary/80">Create</button>
                    <button type="button" onClick={() => setShowCreateChannel(false)} className="flex-1 bg-base-300 text-base-content/60 text-[10px] rounded-lg py-1 hover:bg-base-300/80">Cancel</button>
                  </div>
                </form>
              )}

              {channelsExpanded && (
                <div className="space-y-0.5">
                  {channels.map((ch) => (
                    <ChannelItem
                      key={ch._id}
                      channel={ch}
                      isActive={activeChannel?._id === ch._id}
                      onClick={() => handleSelectChannel(ch)}
                    />
                  ))}
                  {channels.length === 0 && (
                    <p className="text-[11px] text-base-content/30 px-2 py-3 text-center">No channels yet</p>
                  )}
                </div>
              )}
            </div>

            {/* User strip */}
            <div className="border-t border-base-300/40 p-3 flex items-center gap-2">
              <img src={authUser?.profilePic || "/avatar.png"} className="w-8 h-8 rounded-full object-cover flex-shrink-0" alt="" />
              <div className="flex-1 min-w-0">
                <p className="text-base-content text-xs font-semibold truncate">{authUser?.fullName}</p>
                <p className="text-success text-[10px]">Online</p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
              <UsersIcon className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-base-content font-semibold mb-2">Your Workspaces</h3>
            <p className="text-base-content/50 text-xs mb-4">Create a workspace to collaborate with your team</p>
            <button
              onClick={() => setShowCreateWorkspace(true)}
              className="btn-primary-grad text-xs py-2 px-4 flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" /> Create Workspace
            </button>
          </div>
        )}
      </div>

      {showCreateWorkspace && <WorkspaceCreator onClose={() => setShowCreateWorkspace(false)} />}
      {showWorkspaceSettings && activeWorkspace && (
        <WorkspaceSettings onClose={() => setShowWorkspaceSettings(false)} />
      )}
    </div>
  );
}
