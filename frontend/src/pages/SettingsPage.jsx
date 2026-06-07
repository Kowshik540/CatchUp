/**
 * SettingsPage — Telegram-inspired settings, mobile & desktop
 */
import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeftIcon, ChevronRightIcon, SunIcon, MoonIcon,
  BellIcon, ShieldIcon, PaletteIcon, UserIcon,
  StarIcon, Volume2Icon, VolumeXIcon, LogOutIcon,
  MessageCircleIcon, CheckIcon, SmartphoneIcon,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import { useChatStore } from "../store/useChatStore";

const THEMES = [
  { id: "catchup_dark", label: "Dark", sub: "Easy on the eyes", icon: MoonIcon },
  { id: "catchup_light", label: "Light", sub: "Clean & bright", icon: SunIcon },
];

const WALLPAPERS = [
  { id: "default", label: "Default", preview: "bg-[#111b21]" },
  { id: "dots", label: "Dots", preview: "bg-[#0d1b22]" },
  { id: "gradient_teal", label: "Teal Mist", preview: "bg-gradient-to-br from-[#0d1f2d] to-[#0a2a30]" },
  { id: "gradient_purple", label: "Midnight", preview: "bg-gradient-to-br from-[#1a0a2e] to-[#0d0f1e]" },
  { id: "gradient_blue", label: "Ocean", preview: "bg-gradient-to-br from-[#0a1628] to-[#0c1c30]" },
  { id: "gradient_rose", label: "Berry", preview: "bg-gradient-to-br from-[#2a0a1a] to-[#1a0820]" },
];

function Row({ icon: Icon, label, sub, right, onClick, destructive }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-5 py-3.5 hover:bg-base-200/60 transition-colors text-left ${destructive ? "text-error" : ""}`}
    >
      {Icon && (
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${destructive ? "bg-error/15" : "bg-base-200/80"}`}>
          <Icon className={`w-5 h-5 ${destructive ? "text-error" : "text-base-content/60"}`} />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${destructive ? "text-error" : "text-base-content"}`}>{label}</p>
        {sub && <p className="text-xs text-base-content/45 mt-0.5">{sub}</p>}
      </div>
      {right || <ChevronRightIcon className="w-4 h-4 text-base-content/25 flex-shrink-0" />}
    </button>
  );
}

function Toggle({ enabled, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-12 h-6 rounded-full transition-all duration-300 ${enabled ? "bg-primary" : "bg-base-300"}`}
      role="switch"
      aria-checked={enabled}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${enabled ? "translate-x-6" : "translate-x-0"}`} />
    </button>
  );
}

function SectionHeader({ title }) {
  return <p className="section-label pt-5 pb-1">{title}</p>;
}

export default function SettingsPage() {
  const { authUser, logout, updateProfile } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { isSoundEnabled, toggleSound } = useChatStore();

  const [wallpaper, setWallpaper] = useState(
    () => localStorage.getItem("catchup_wallpaper") || "default"
  );
  const [notifications, setNotifications] = useState(true);
  const [activeSection, setActiveSection] = useState(null);
  const [editingAbout, setEditingAbout] = useState(false);
  const [aboutText, setAboutText] = useState(authUser?.about || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleWallpaper = (id) => {
    setWallpaper(id);
    localStorage.setItem("catchup_wallpaper", id);
  };

  const handleAboutSave = async () => {
    setIsSaving(true);
    await updateProfile({ about: aboutText });
    setIsSaving(false);
    setEditingAbout(false);
  };

  return (
    <div className="min-h-[100dvh] bg-base-100">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-base-100/90 backdrop-blur-xl border-b border-base-300/30 flex items-center gap-3 px-4 py-4 pt-safe">
        <Link to="/" className="btn-icon">
          <ArrowLeftIcon className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold text-base-content">Settings</h1>
      </div>

      <div className="max-w-2xl mx-auto pb-16">
        {/* Profile card */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-4 p-4 bg-base-200/50 rounded-2xl border border-base-300/30">
            <div className="relative flex-shrink-0">
              <img src={authUser?.profilePic || "/avatar.png"} className="w-16 h-16 rounded-full object-cover" alt="" />
              <span className="absolute bottom-0 right-0 w-4 h-4 bg-primary rounded-full border-2 border-base-100" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base-content font-bold text-lg">{authUser?.fullName}</p>
              <p className="text-base-content/50 text-xs mb-1">{authUser?.email}</p>
              {editingAbout ? (
                <div className="flex gap-2 mt-1">
                  <input
                    value={aboutText}
                    onChange={(e) => setAboutText(e.target.value)}
                    maxLength={200}
                    className="flex-1 bg-base-300/60 rounded-lg px-2.5 py-1 text-xs text-base-content focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <button onClick={handleAboutSave} disabled={isSaving} className="text-xs text-primary font-semibold hover:text-primary/80">
                    {isSaving ? "…" : "Save"}
                  </button>
                  <button onClick={() => setEditingAbout(false)} className="text-xs text-base-content/40">Cancel</button>
                </div>
              ) : (
                <button onClick={() => { setEditingAbout(true); setAboutText(authUser?.about || ""); }} className="text-xs text-base-content/40 hover:text-primary transition-colors text-left">
                  {authUser?.about || "Tap to add a bio…"}
                </button>
              )}
            </div>
            <Link to="/" className="btn-icon-sm text-base-content/40">
              <ChevronRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Notifications */}
        <SectionHeader title="Notifications" />
        <div className="bg-base-200/30 rounded-2xl mx-3 overflow-hidden border border-base-300/20">
          <Row
            icon={BellIcon}
            label="Push notifications"
            sub="Get notified for new messages"
            right={<Toggle enabled={notifications} onToggle={() => setNotifications((v) => !v)} />}
          />
          <div className="h-px bg-base-300/25 ml-16" />
          <Row
            icon={Volume2Icon}
            label="Message sounds"
            sub="Play sound when receiving messages"
            right={<Toggle enabled={isSoundEnabled} onToggle={toggleSound} />}
          />
        </div>

        {/* Appearance */}
        <SectionHeader title="Appearance" />
        <div className="bg-base-200/30 rounded-2xl mx-3 overflow-hidden border border-base-300/20">
          {/* Theme selection */}
          <div className="px-5 py-4">
            <p className="text-sm font-medium text-base-content mb-3">Theme</p>
            <div className="grid grid-cols-2 gap-3">
              {THEMES.map(({ id, label, sub, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all ${
                    theme === id ? "border-primary bg-primary/10" : "border-base-300/40 bg-base-200/50 hover:border-base-300"
                  }`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${theme === id ? "text-primary" : "text-base-content/50"}`} />
                  <div className="text-left">
                    <p className={`text-sm font-semibold ${theme === id ? "text-primary" : "text-base-content"}`}>{label}</p>
                    <p className="text-[10px] text-base-content/40">{sub}</p>
                  </div>
                  {theme === id && <CheckIcon className="w-4 h-4 text-primary ml-auto" />}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-base-300/25 mx-5" />

          {/* Wallpaper */}
          <div className="px-5 py-4">
            <p className="text-sm font-medium text-base-content mb-3">Chat Wallpaper</p>
            <div className="grid grid-cols-3 gap-2">
              {WALLPAPERS.map(({ id, label, preview }) => (
                <button
                  key={id}
                  onClick={() => handleWallpaper(id)}
                  className={`h-16 rounded-xl border-2 overflow-hidden transition-all ${
                    wallpaper === id ? "border-primary ring-2 ring-primary/30" : "border-base-300/30 hover:border-base-300"
                  } ${preview}`}
                >
                  <span className="text-[9px] text-white/50 font-medium px-1">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Privacy */}
        <SectionHeader title="Privacy" />
        <div className="bg-base-200/30 rounded-2xl mx-3 overflow-hidden border border-base-300/20">
          <Row icon={ShieldIcon} label="Privacy settings" sub="Control who can see your info" />
          <div className="h-px bg-base-300/25 ml-16" />
          <Row icon={SmartphoneIcon} label="Linked devices" sub="Manage logged-in devices" />
        </div>

        {/* Other */}
        <SectionHeader title="Other" />
        <div className="bg-base-200/30 rounded-2xl mx-3 overflow-hidden border border-base-300/20">
          <Link to="/workspaces">
            <Row icon={MessageCircleIcon} label="Workspaces" sub="Channels, threads & collaboration" />
          </Link>
          <div className="h-px bg-base-300/25 ml-16" />
          <Row icon={StarIcon} label="Starred messages" sub="View your saved messages" onClick={() => {}} />
        </div>

        {/* Logout */}
        <div className="mt-3 mx-3">
          <div className="bg-base-200/30 rounded-2xl overflow-hidden border border-base-300/20">
            <Row icon={LogOutIcon} label="Log out" destructive onClick={logout} right={null} />
          </div>
        </div>

        <p className="text-center text-base-content/25 text-xs pt-8 pb-4">CatchUp v2.0 · Made with ❤️</p>
      </div>
    </div>
  );
}
