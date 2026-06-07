import { ArrowLeftIcon, CrownIcon, ShieldIcon } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";

const ROLE_CONFIG = {
  owner: { icon: CrownIcon, color: "text-warning", bg: "bg-warning/10" },
  admin: { icon: ShieldIcon, color: "text-primary", bg: "bg-primary/10" },
  moderator: { icon: ShieldIcon, color: "text-info", bg: "bg-info/10" },
  member: { icon: null, color: "text-base-content/40", bg: "bg-base-300/20" },
};

export default function WorkspaceMembers({ onBack }) {
  const { activeWorkspace } = useWorkspaceStore();
  const { onlineUsers } = useAuthStore();

  const members = activeWorkspace?.members || [];
  const sorted = [...members].sort((a, b) => {
    const order = { owner: 0, admin: 1, moderator: 2, member: 3 };
    return (order[a.role] ?? 4) - (order[b.role] ?? 4);
  });

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-base-300/40 bg-base-100/90 backdrop-blur-sm flex-shrink-0">
        <button onClick={onBack} className="md:hidden btn-ghost-sm -ml-1"><ArrowLeftIcon className="w-5 h-5" /></button>
        <h2 className="text-base-content font-semibold">Members</h2>
        <span className="text-base-content/40 text-sm">{members.length} total</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-2xl mx-auto space-y-1">
          {sorted.map((m) => {
            const user = m.userId;
            if (!user?._id) return null;
            const uid = user._id?.toString();
            const isOnline = onlineUsers.includes(uid);
            const config = ROLE_CONFIG[m.role] || ROLE_CONFIG.member;
            const Icon = config.icon;

            return (
              <div key={uid} className="flex items-center gap-3 p-3 rounded-xl hover:bg-base-200/50 transition-colors">
                <div className={`relative flex-shrink-0 avatar ${isOnline ? "online" : "offline"}`}>
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <img src={user.profilePic || "/avatar.png"} className="w-full h-full object-cover" alt="" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base-content font-medium text-sm truncate">{user.fullName}</p>
                  <p className="text-base-content/40 text-xs truncate">{user.email}</p>
                </div>
                <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full capitalize font-medium ${config.bg} ${config.color}`}>
                  {Icon && <Icon className="w-3 h-3" />}
                  {m.role}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
