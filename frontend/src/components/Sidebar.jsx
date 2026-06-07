import { useState } from "react";
import { Link } from "react-router";
import {
  MessageCircleIcon, UsersIcon, UserIcon, CircleIcon,
  SettingsIcon, SunIcon, MoonIcon, LayoutDashboardIcon,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import ChatsList from "./ChatsList";
import ContactList from "./ContactList";
import GroupsList from "./GroupsList";
import StatusPage from "./StatusView";
import ProfileHeader from "./ProfileHeader";

const TABS = [
  { id: "chats", icon: MessageCircleIcon, label: "Chats" },
  { id: "groups", icon: UsersIcon, label: "Groups" },
  { id: "contacts", icon: UserIcon, label: "Contacts" },
  { id: "status", icon: CircleIcon, label: "Status" },
];

export default function Sidebar({ onSelectConversation }) {
  const { activeTab, setActiveTab, pendingRequestsCount } = useChatStore();
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="flex h-full w-full">
      {/* ── Icon rail (left strip) ─────────────────────────────────── */}
      <div className="flex flex-col items-center py-4 px-2 gap-1 bg-base-200/50 border-r border-base-300/30 flex-shrink-0 w-14">
        {/* Logo */}
        <Link to="/landing" className="mb-4 flex-shrink-0">
          <div className="w-9 h-9 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center shadow-glow hover:shadow-glow-lg transition-shadow">
            <MessageCircleIcon className="w-5 h-5 text-white" />
          </div>
        </Link>

        {/* Nav tabs */}
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            title={tab.label}
            className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 ${
              activeTab === tab.id
                ? "bg-primary/15 text-primary"
                : "text-base-content/40 hover:text-base-content hover:bg-base-300/50"
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.id === "contacts" && pendingRequestsCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-3 h-3 bg-red-500 rounded-full text-[7px] text-white flex items-center justify-center font-bold leading-none">
                {pendingRequestsCount > 9 ? "9+" : pendingRequestsCount}
              </span>
            )}
          </button>
        ))}

        {/* Workspace link */}
        <Link
          to="/workspaces"
          title="Workspaces"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-base-content/40 hover:text-base-content hover:bg-base-300/50 transition-all"
        >
          <LayoutDashboardIcon className="w-5 h-5" />
        </Link>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title="Toggle theme"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-base-content/40 hover:text-base-content hover:bg-base-300/50 transition-all"
        >
          {theme === "catchup_dark" ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
        </button>

        {/* Settings */}
        <Link
          to="/settings"
          title="Settings"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-base-content/40 hover:text-base-content hover:bg-base-300/50 transition-all"
        >
          <SettingsIcon className="w-5 h-5" />
        </Link>
      </div>

      {/* ── Main sidebar panel ─────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ProfileHeader />
        <div className="flex-1 overflow-y-auto p-3">
          {activeTab === "chats" && <ChatsList onSelect={onSelectConversation} />}
          {activeTab === "groups" && <GroupsList onSelect={onSelectConversation} />}
          {activeTab === "contacts" && <ContactList onSelect={onSelectConversation} />}
          {activeTab === "status" && <StatusPage />}
        </div>
      </div>
    </div>
  );
}
