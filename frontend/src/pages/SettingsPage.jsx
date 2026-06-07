import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeftIcon, SunIcon, MoonIcon, BellIcon, ShieldIcon,
  UserIcon, PaletteIcon, VolumeXIcon, Volume2Icon, CheckIcon,
  LogOutIcon, EyeOffIcon, EyeIcon, KeyIcon,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import { useChatStore } from "../store/useChatStore";

const THEMES = [
  { id: "catchup_dark", label: "Dark", icon: MoonIcon, desc: "Easy on the eyes at night" },
  { id: "catchup_light", label: "Light", icon: SunIcon, desc: "Clean and bright" },
];

const WALLPAPERS = [
  { id: "default", label: "Default", bg: "bg-slate-900" },
  { id: "subtle", label: "Subtle dots", pattern: true },
  { id: "gradient_blue", label: "Deep blue", bg: "bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900" },
  { id: "gradient_purple", label: "Midnight", bg: "bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900" },
  { id: "gradient_teal", label: "Ocean", bg: "bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900" },
  { id: "gradient_rose", label: "Rose", bg: "bg-gradient-to-br from-slate-900 via-rose-950 to-slate-900" },
];

function Section({ title, icon: Icon, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-base-300/50">
        <Icon className="w-4 h-4 text-primary" />
        <h3 className="text-base-content font-semibold text-sm">{title}</h3>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function ToggleRow({ label, desc, enabled, onToggle }) {
  return (
    <div className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-base-200/50 transition-colors">
      <div>
        <p className="text-base-content text-sm font-medium">{label}</p>
        {desc && <p className="text-base-content/50 text-xs mt-0.5">{desc}</p>}
      </div>
      <button
        onClick={onToggle}
        className={`relative w-11 h-6 rounded-full transition-all duration-300 ${enabled ? "bg-primary" : "bg-base-300"}`}
        aria-checked={enabled}
        role="switch"
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${enabled ? "translate-x-5" : "translate-x-0"}`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { authUser, logout, updateProfile } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { isSoundEnabled, toggleSound } = useChatStore();

  const [wallpaper, setWallpaper] = useState(() =>
    localStorage.getItem("catchup_wallpaper") || "default"
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    authUser?.notificationsEnabled !== false
  );
  const [showAboutEdit, setShowAboutEdit] = useState(false);
  const [aboutText, setAboutText] = useState(authUser?.about || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleWallpaperChange = (id) => {
    setWallpaper(id);
    localStorage.setItem("catchup_wallpaper", id);
  };

  const handleAboutSave = async () => {
    setIsSaving(true);
    await updateProfile({ about: aboutText });
    setIsSaving(false);
    setShowAboutEdit(false);
  };

  return (
    <div className="min-h-screen bg-base-100">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-base-100/90 backdrop-blur-md border-b border-base-300/50 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <Link to="/" className="btn-ghost-sm">
            <ArrowLeftIcon className="w-5 h-5" />
          </Link>
          <h1 className="text-base-content font-bold text-lg">Settings</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-8">
        {/* Profile section */}
        <div className="flex items-center gap-4 p-4 bg-base-200/50 rounded-2xl border border-base-300/40">
          <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-primary/30">
            <img src={authUser?.profilePic || "/avatar.png"} alt="Profile" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base-content font-semibold text-base truncate">{authUser?.fullName}</h2>
            <p className="text-base-content/60 text-sm truncate">{authUser?.email}</p>
            {showAboutEdit ? (
              <div className="mt-2 flex gap-2">
                <input
                  value={aboutText}
                  onChange={(e) => setAboutText(e.target.value)}
                  maxLength={200}
                  className="flex-1 bg-base-300 rounded-lg px-3 py-1.5 text-sm text-base-content focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  onClick={handleAboutSave}
                  disabled={isSaving}
                  className="px-3 py-1.5 bg-primary text-white text-xs rounded-lg hover:bg-primary/80"
                >
                  {isSaving ? "..." : "Save"}
                </button>
                <button onClick={() => setShowAboutEdit(false)} className="px-3 py-1.5 bg-base-300 text-base-content/60 text-xs rounded-lg hover:bg-base-300/80">
                  Cancel
                </button>
              </div>
            ) : (
              <button onClick={() => setShowAboutEdit(true)} className="text-primary text-xs mt-1 hover:underline">
                {authUser?.about || "Add about..."}
              </button>
            )}
          </div>
          <Link to="/" className="text-xs text-primary hover:underline flex-shrink-0">Edit</Link>
        </div>

        {/* Appearance */}
        <Section title="Appearance" icon={PaletteIcon}>
          <div className="grid grid-cols-2 gap-3">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all ${
                  theme === t.id ? "border-primary bg-primary/10" : "border-base-300/50 bg-base-200/50 hover:border-base-300"
                }`}
              >
                <t.icon className={`w-5 h-5 ${theme === t.id ? "text-primary" : "text-base-content/50"}`} />
                <div className="text-left">
                  <p className={`text-sm font-medium ${theme === t.id ? "text-primary" : "text-base-content"}`}>{t.label}</p>
                  <p className="text-[10px] text-base-content/40">{t.desc}</p>
                </div>
                {theme === t.id && <CheckIcon className="w-4 h-4 text-primary ml-auto" />}
              </button>
            ))}
          </div>

          {/* Wallpaper picker */}
          <div className="mt-4">
            <p className="text-base-content/60 text-xs mb-2.5 font-medium uppercase tracking-wide">Chat Wallpaper</p>
            <div className="grid grid-cols-3 gap-2">
              {WALLPAPERS.map((w) => (
                <button
                  key={w.id}
                  onClick={() => handleWallpaperChange(w.id)}
                  className={`h-16 rounded-xl border-2 transition-all overflow-hidden ${
                    wallpaper === w.id ? "border-primary ring-2 ring-primary/30" : "border-base-300/50"
                  } ${w.bg || ""} ${w.pattern ? "chat-bg-pattern" : ""}`}
                >
                  <span className="text-[10px] text-white/60 font-medium">{w.label}</span>
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Notifications */}
        <Section title="Notifications" icon={BellIcon}>
          <ToggleRow
            label="Push notifications"
            desc="Get notified for new messages"
            enabled={notificationsEnabled}
            onToggle={() => setNotificationsEnabled((v) => !v)}
          />
          <ToggleRow
            label="Message sounds"
            desc="Play sound on new messages"
            enabled={isSoundEnabled}
            onToggle={toggleSound}
          />
        </Section>

        {/* Privacy */}
        <Section title="Privacy" icon={ShieldIcon}>
          <div className="space-y-1">
            <div className="flex items-center justify-between py-2.5 px-3">
              <div className="flex items-center gap-3">
                <EyeIcon className="w-4 h-4 text-base-content/50" />
                <div>
                  <p className="text-base-content text-sm font-medium">Last seen</p>
                  <p className="text-base-content/50 text-xs">Visible to your contacts</p>
                </div>
              </div>
              <span className="text-primary text-xs font-medium">Everyone</span>
            </div>
            <div className="flex items-center justify-between py-2.5 px-3">
              <div className="flex items-center gap-3">
                <UserIcon className="w-4 h-4 text-base-content/50" />
                <div>
                  <p className="text-base-content text-sm font-medium">Profile photo</p>
                  <p className="text-base-content/50 text-xs">Visible to your contacts</p>
                </div>
              </div>
              <span className="text-primary text-xs font-medium">Contacts</span>
            </div>
          </div>
        </Section>

        {/* Account */}
        <Section title="Account" icon={KeyIcon}>
          <div className="space-y-1 text-sm">
            <div className="px-3 py-2.5">
              <p className="text-base-content/60 text-xs mb-1">Email</p>
              <p className="text-base-content font-medium">{authUser?.email}</p>
            </div>
            <div className="px-3 py-2.5">
              <p className="text-base-content/60 text-xs mb-1">Joined</p>
              <p className="text-base-content font-medium">
                {authUser?.createdAt ? new Date(authUser.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "—"}
              </p>
            </div>
          </div>
        </Section>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium"
        >
          <LogOutIcon className="w-4 h-4" />
          Sign Out
        </button>

        <p className="text-center text-base-content/30 text-xs pb-4">
          CatchUp v1.0.0 · Built with ❤️
        </p>
      </div>
    </div>
  );
}
