import { useEffect } from "react";
import { ArrowLeftIcon, UsersIcon, MessageCircleIcon, FileIcon, HashIcon } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className={`p-4 bg-base-200/60 border border-base-300/40 rounded-2xl`}>
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-base-content/60 text-sm">{label}</span>
      </div>
      <p className="text-2xl font-bold text-base-content">{value ?? "—"}</p>
    </div>
  );
}

function MiniBar({ value, max, color }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="h-1.5 bg-base-300/40 rounded-full overflow-hidden flex-1">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function WorkspaceAnalytics({ onBack }) {
  const { activeWorkspace, analytics, isAnalyticsLoading, getAnalytics } = useWorkspaceStore();

  useEffect(() => {
    if (activeWorkspace) getAnalytics(activeWorkspace._id);
  }, [activeWorkspace?._id]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-base-300/40 bg-base-100/90 backdrop-blur-sm flex-shrink-0">
        <button onClick={onBack} className="md:hidden btn-ghost-sm -ml-1"><ArrowLeftIcon className="w-5 h-5" /></button>
        <h2 className="text-base-content font-semibold">Analytics</h2>
        <span className="text-base-content/40 text-sm">{activeWorkspace?.name}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {isAnalyticsLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : analytics ? (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={UsersIcon} label="Members" value={analytics.totalMembers} color="bg-primary/15 text-primary" />
              <StatCard icon={MessageCircleIcon} label="Messages" value={analytics.totalMessages} color="bg-violet-500/15 text-violet-400" />
              <StatCard icon={HashIcon} label="Channels" value={analytics.totalChannels} color="bg-cyan-500/15 text-cyan-400" />
              <StatCard icon={FileIcon} label="Files" value={analytics.totalFiles} color="bg-orange-500/15 text-orange-400" />
            </div>

            {/* Messages per day */}
            {analytics.messagesPerDay?.length > 0 && (
              <div className="bg-base-200/60 border border-base-300/40 rounded-2xl p-5">
                <h3 className="text-base-content font-semibold mb-4 text-sm">Messages — Last 7 Days</h3>
                <div className="space-y-2">
                  {analytics.messagesPerDay.map((d) => {
                    const max = Math.max(...analytics.messagesPerDay.map((x) => x.count));
                    return (
                      <div key={d._id} className="flex items-center gap-3">
                        <span className="text-base-content/50 text-xs w-20 text-right">{d._id}</span>
                        <MiniBar value={d.count} max={max} color="bg-primary/60" />
                        <span className="text-base-content/60 text-xs w-8 text-right">{d.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Top members */}
            {analytics.topMembers?.length > 0 && (
              <div className="bg-base-200/60 border border-base-300/40 rounded-2xl p-5">
                <h3 className="text-base-content font-semibold mb-4 text-sm">Most Active Members</h3>
                <div className="space-y-2">
                  {analytics.topMembers.map((m, i) => (
                    <div key={m._id} className="flex items-center gap-3">
                      <span className="text-base-content/30 text-xs w-4">{i + 1}</span>
                      <img src={m.user?.profilePic || "/avatar.png"} className="w-7 h-7 rounded-full object-cover" alt="" />
                      <span className="text-base-content text-sm flex-1 truncate">{m.user?.fullName}</span>
                      <span className="text-primary text-sm font-semibold">{m.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex justify-center py-12 text-base-content/40 text-sm">No analytics data yet</div>
        )}
      </div>
    </div>
  );
}
