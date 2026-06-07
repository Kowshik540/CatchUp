import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useAuthStore } from "./store/useAuthStore";
import { useThemeStore } from "./store/useThemeStore";
import PageLoader from "./components/PageLoader";
import { Toaster } from "react-hot-toast";
import { BotIcon } from "lucide-react";

// Lazy load pages
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignUpPage = lazy(() => import("./pages/SignUpPage"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const WorkspacePage = lazy(() => import("./pages/WorkspacePage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const AIAssistant = lazy(() => import("./components/AIAssistant"));

function App() {
  const { checkAuth, isCheckingAuth, authUser } = useAuthStore();
  const { theme } = useThemeStore();
  const [showAI, setShowAI] = useState(false);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) return <PageLoader />;

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" replace />} />
          <Route path="/signup" element={!authUser ? <SignUpPage /> : <Navigate to="/" replace />} />

          {/* Protected */}
          <Route path="/" element={authUser ? <ChatPage /> : <Navigate to="/landing" replace />} />
          <Route path="/workspaces" element={authUser ? <WorkspacePage /> : <Navigate to="/login" replace />} />
          <Route path="/settings" element={authUser ? <SettingsPage /> : <Navigate to="/login" replace />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to={authUser ? "/" : "/landing"} replace />} />
        </Routes>

        {/* AI Assistant overlay — available when logged in */}
        {authUser && showAI && (
          <AIAssistant onClose={() => setShowAI(false)} />
        )}
      </Suspense>

      {/* Floating AI button */}
      {authUser && !showAI && (
        <button
          onClick={() => setShowAI(true)}
          className="fixed bottom-6 right-6 z-40 w-13 h-13 bg-gradient-to-br from-violet-500 to-violet-700 text-white rounded-2xl shadow-lg hover:shadow-glow-lg transition-all hover:scale-105 active:scale-95 flex items-center justify-center"
          title="Open AI Assistant"
          aria-label="Open AI Assistant"
          style={{ width: 52, height: 52 }}
        >
          <BotIcon className="w-6 h-6" />
        </button>
      )}

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: "var(--b2, #1e293b)",
            color: "var(--bc, #e2e8f0)",
            border: "1px solid var(--b3, #334155)",
            borderRadius: "12px",
            fontSize: "13px",
            padding: "10px 14px",
          },
          success: { iconTheme: { primary: "#06b6d4", secondary: "white" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "white" } },
        }}
      />
    </>
  );
}

export default App;
