import { useEffect, useState, lazy, Suspense } from "react";
import { useWorkspaceStore } from "../store/useWorkspaceStore";
import { useAuthStore } from "../store/useAuthStore";
import WorkspaceSidebar from "../components/workspace/WorkspaceSidebar";
import ChannelView from "../components/workspace/ChannelView";
import WorkspaceHome from "../components/workspace/WorkspaceHome";
import PageLoader from "../components/PageLoader";

export default function WorkspacePage() {
  const {
    workspaces, getWorkspaces, isWorkspacesLoading,
    activeWorkspace, setActiveWorkspace,
    activeChannel, subscribeToWorkspace, unsubscribeFromWorkspace,
  } = useWorkspaceStore();
  const { socket } = useAuthStore();

  const [showMobileChannel, setShowMobileChannel] = useState(false);

  useEffect(() => {
    getWorkspaces();
  }, []);

  useEffect(() => {
    if (!socket) return;
    subscribeToWorkspace();
    return () => unsubscribeFromWorkspace();
  }, [socket]);

  useEffect(() => {
    if (activeChannel) setShowMobileChannel(true);
  }, [activeChannel]);

  if (isWorkspacesLoading && workspaces.length === 0) return <PageLoader />;

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-base-100">
      {/* ── Workspace sidebar ─────────────────────────────────────────── */}
      <div
        className={`flex-shrink-0 h-full border-r border-base-300/50 ${
          showMobileChannel ? "hidden md:flex" : "flex"
        } w-full md:w-72 lg:w-80`}
      >
        <WorkspaceSidebar
          onSelectChannel={() => setShowMobileChannel(true)}
        />
      </div>

      {/* ── Main area ─────────────────────────────────────────────────── */}
      <div
        className={`flex-1 flex flex-col h-full overflow-hidden ${
          showMobileChannel ? "flex" : "hidden md:flex"
        }`}
      >
        {activeChannel ? (
          <ChannelView onBack={() => setShowMobileChannel(false)} />
        ) : (
          <WorkspaceHome />
        )}
      </div>
    </div>
  );
}
