import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import BorderAnimatedContainer from "../components/BorderAnimatedContainer";
import ProfileHeader from "../components/ProfileHeader";
import ActiveTabSwitch from "../components/ActiveTabSwitch";
import ChatsList from "../components/ChatsList";
import ContactList from "../components/ContactList";
import GroupsList from "../components/GroupsList";
import StatusPage from "../components/StatusView";
import ChatContainer from "../components/ChatContainer";
import NoConversationPlaceholder from "../components/NoConversationPlaceholder";

function ChatPage() {
  const {
    activeTab,
    selectedUser,
    selectedGroup,
    subscribeToContactEvents,
    unsubscribeFromContactEvents,
    getPendingRequests,
    getContacts,
    getGroups,
  } = useChatStore();
  const { socket } = useAuthStore();

  useEffect(() => {
    if (!socket) return;
    subscribeToContactEvents();
    getPendingRequests();
    getContacts();
    getGroups();
    return () => unsubscribeFromContactEvents();
  }, [socket]);

  const hasConversation = selectedUser || selectedGroup;

  const renderSidebarContent = () => {
    switch (activeTab) {
      case "chats": return <ChatsList />;
      case "groups": return <GroupsList />;
      case "contacts": return <ContactList />;
      case "status": return <StatusPage />;
      default: return <ChatsList />;
    }
  };

  return (
    <div className="relative w-full max-w-6xl h-[calc(100vh-2rem)] max-h-[860px] min-h-[500px]">
      <BorderAnimatedContainer>
        <div className="flex w-full h-full overflow-hidden rounded-2xl">
          {/* LEFT SIDEBAR */}
          <div className="w-72 lg:w-80 bg-slate-800/50 backdrop-blur-sm flex flex-col flex-shrink-0 border-r border-slate-700/50">
            <ProfileHeader />
            <ActiveTabSwitch />
            <div className="flex-1 overflow-y-auto p-3">
              {renderSidebarContent()}
            </div>
          </div>

          {/* MAIN AREA */}
          <div className="flex-1 flex flex-col bg-slate-900/50 backdrop-blur-sm overflow-hidden relative">
            {hasConversation ? <ChatContainer /> : <NoConversationPlaceholder />}
          </div>
        </div>
      </BorderAnimatedContainer>
    </div>
  );
}

export default ChatPage;
