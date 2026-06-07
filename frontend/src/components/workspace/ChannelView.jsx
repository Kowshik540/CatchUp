import { useState, useRef, useEffect } from "react";
import {
  ArrowLeftIcon, HashIcon, MegaphoneIcon, VolumeIcon,
  UsersIcon, BarChart2Icon, StickyNoteIcon,
} from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";
import WorkspaceAnalytics from "./WorkspaceAnalytics";
import WorkspaceMembers from "./WorkspaceMembers";
import NotesView from "./NotesView";
import ChannelMessageList from "./ChannelMessageList";
import ChannelInput from "./ChannelInput";
import ThreadPanel from "./ThreadPanel";

export default function ChannelView({ onBack }) {
  const { activeChannel, activeWorkspace, threadOpen } = useWorkspaceStore();

  if (!activeChannel) return null;

  // Special views
  if (activeChannel.type === "analytics") {
    return <WorkspaceAnalytics onBack={onBack} />;
  }
  if (activeChannel.type === "members") {
    return <WorkspaceMembers onBack={onBack} />;
  }
  if (activeChannel.type === "notes") {
    return <NotesView onBack={onBack} />;
  }

  const isAnnouncement = activeChannel.type === "announcement";
  const ICONS = { text: HashIcon, announcement: MegaphoneIcon, voice: VolumeIcon };
  const Icon = ICONS[activeChannel.type] || HashIcon;

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Main channel ──────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 h-full min-w-0">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 bg-base-100/90 backdrop-blur-sm border-b border-base-300/40 flex-shrink-0">
          <button onClick={onBack} className="md:hidden btn-ghost-sm -ml-1">
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Icon className="w-5 h-5 text-base-content/50 flex-shrink-0" />
            <h2 className="text-base-content font-semibold truncate">{activeChannel.name}</h2>
            {isAnnouncement && (
              <span className="text-xs bg-warning/15 text-warning px-2 py-0.5 rounded-full font-medium flex-shrink-0">Announcement</span>
            )}
          </div>
          {activeChannel.description && (
            <p className="hidden lg:block text-base-content/40 text-xs truncate max-w-xs">{activeChannel.description}</p>
          )}
        </div>

        {/* Messages */}
        <ChannelMessageList />

        {/* Input */}
        <ChannelInput isAnnouncement={isAnnouncement} />
      </div>

      {/* ── Thread panel ──────────────────────────────────────────── */}
      {threadOpen && (
        <div className="w-80 flex-shrink-0 border-l border-base-300/40 h-full overflow-hidden hidden lg:flex flex-col">
          <ThreadPanel />
        </div>
      )}
    </div>
  );
}
