import { useChatStore } from "../store/useChatStore";

const TABS = [
  { id: "chats", label: "Chats" },
  { id: "groups", label: "Groups" },
  { id: "contacts", label: "Contacts" },
  { id: "status", label: "Status" },
];

function ActiveTabSwitch() {
  const { activeTab, setActiveTab, pendingRequestsCount } = useChatStore();

  return (
    <div className="flex gap-1 p-2 border-b border-slate-700/50 overflow-x-auto">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`flex-1 py-1.5 px-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap relative min-w-0 ${
            activeTab === tab.id
              ? "bg-cyan-500/20 text-cyan-400"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/30"
          }`}
        >
          {tab.label}
          {tab.id === "contacts" && pendingRequestsCount > 0 && (
            <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[8px] font-bold rounded-full min-w-[12px] h-[12px] flex items-center justify-center px-0.5 leading-none">
              {pendingRequestsCount}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export default ActiveTabSwitch;
