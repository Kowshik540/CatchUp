import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useAuthStore } from "./store/useAuthStore";
import { useThemeStore } from "./store/useThemeStore";
import PageLoader from "./components/PageLoader";
import { Toaster } from "react-hot-toast";

// Lazy load pages
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignUpPage = lazy(() => import("./pages/SignUpPage"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const WorkspacePage = lazy(() => import("./pages/WorkspacePage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

function App() {
  const { checkAuth, isCheckingAuth, authUser } = useAuthStore();
  const { theme } = useThemeStore();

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
      </Suspense>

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
