import { HashIcon, UsersIcon, BarChart2Icon, StickyNoteIcon, ArrowRightIcon } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";
import { Link } from "react-router";

export default function WorkspaceHome() {
  const { activeWorkspace, channels, setActiveChannel, workspaces } = useWorkspaceStore();
  const { authUser } = useAuthStore();

  if (!activeWorkspace) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-10">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6">
          <UsersIcon className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-base-content mb-3">
          Welcome to CatchUp Workspaces
        </h2>
        <p className="text-base-content/50 text-base max-w-md leading-relaxed mb-6">
          Create or join a workspace to collaborate with your team — channels, threads, notes, and analytics all in one place.
        </p>
        <div className="flex flex-wrap gap-4 justify-center text-sm text-base-content/40">
          {["#channels", "Threads", "📝 Notes", "📊 Analytics", "👥 Members"].map((f) => (
            <span key={f} className="bg-base-200 border border-base-300/40 px-3 py-1.5 rounded-full">{f}</span>
          ))}
        </div>
      </div>
    );
  }

  const QUICK_ACTIONS = [
    { icon: HashIcon, label: "Browse Channels", action: () => setActiveChannel(channels[0]) },
    { icon: UsersIcon, label: "View Members", action: () => setActiveChannel({ _id: "__members", type: "members", name: "Members", workspaceId: activeWorkspace._id }) },
    { icon: StickyNoteIcon, label: "Open Notes", action: () => setActiveChannel({ _id: "__notes", type: "notes", name: "Notes", workspaceId: activeWorkspace._id }) },
    { icon: BarChart2Icon, label: "Analytics", action: () => setActiveChannel({ _id: "__analytics", type: "analytics", name: "Analytics", workspaceId: activeWorkspace._id }) },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Hero */}
      <div className="px-8 py-10 bg-gradient-to-br from-base-200/60 to-transparent border-b border-base-300/30">
        <div className="max-w-2xl mx-auto flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0">
            {activeWorkspace.avatar ? (
              <img src={activeWorkspace.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-white text-2xl font-bold">
                {activeWorkspace.name[0].toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-base-content">{activeWorkspace.name}</h1>
            {activeWorkspace.description && (
              <p className="text-base-content/60 text-sm mt-0.5">{activeWorkspace.description}</p>
            )}
            <p className="text-base-content/40 text-xs mt-1">
              {activeWorkspace.members?.length} member{activeWorkspace.members?.length !== 1 ? "s" : ""} · {channels.length} channel{channels.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      <div className="p-8 max-w-2xl mx-auto w-full space-y-8">
        {/* Quick actions */}
        <div>
          <h3 className="text-base-content/60 text-xs font-semibold uppercase tracking-wide mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {QUICK_ACTIONS.map(({ icon: Icon, label, action }) => (
              <button
                key={label}
                onClick={action}
                className="flex items-center gap-3 p-4 bg-base-200/60 border border-base-300/40 rounded-2xl hover:bg-base-300/50 hover:border-primary/30 transition-all text-left group"
              >
                <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-base-content text-sm font-medium">{label}</span>
                <ArrowRightIcon className="w-4 h-4 text-base-content/30 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>

        {/* Recent channels */}
        {channels.length > 0 && (
          <div>
            <h3 className="text-base-content/60 text-xs font-semibold uppercase tracking-wide mb-3">Channels</h3>
            <div className="space-y-1">
              {channels.slice(0, 5).map((ch) => (
                <button
                  key={ch._id}
                  onClick={() => setActiveChannel(ch)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-base-300/40 transition-colors text-left"
                >
                  <HashIcon className="w-4 h-4 text-base-content/40 flex-shrink-0" />
                  <span className="text-base-content text-sm">{ch.name}</span>
                  {ch.description && (
                    <span className="text-base-content/30 text-xs truncate hidden md:block">{ch.description}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
