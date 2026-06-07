/**
 * MobileBottomNav — WhatsApp-style bottom navigation for mobile
 */
import { MessageCircleIcon, UsersIcon, UserIcon, CircleIcon, SettingsIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { Link } from "react-router";

const TABS = [
  { id: "chats", icon: MessageCircleIcon, label: "Chats" },
  { id: "status", icon: CircleIcon, label: "Updates" },
  { id: "contacts", icon: UserIcon, label: "Contacts" },
  { id: "groups", icon: UsersIcon, label: "Groups" },
];

export default function MobileBottomNav({ activeTab, onChange }) {
  const { pendingRequestsCount } = useChatStore();

  return (
    <nav className="flex bg-base-100 border-t border-base-300/30 pb-safe shadow-header">
      {TABS.map(({ id, icon: Icon, label }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`bottom-nav-item ${isActive ? "bottom-nav-item-active" : ""}`}
            aria-label={label}
          >
            <div className="relative">
              <Icon className={`w-[22px] h-[22px] transition-all duration-150 ${isActive ? "stroke-[2.5]" : "stroke-2"}`} />
              {id === "contacts" && pendingRequestsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] bg-error text-white text-[8px] font-bold rounded-full flex items-center justify-center px-0.5 leading-none">
                  {pendingRequestsCount > 9 ? "9+" : pendingRequestsCount}
                </span>
              )}
            </div>
            <span className={`text-[10px] font-medium transition-all ${isActive ? "font-semibold" : ""}`}>{label}</span>
          </button>
        );
      })}
      <Link to="/settings" className="bottom-nav-item" aria-label="Settings">
        <SettingsIcon className="w-[22px] h-[22px] stroke-2" />
        <span className="text-[10px] font-medium">Settings</span>
      </Link>
    </nav>
  );
}
