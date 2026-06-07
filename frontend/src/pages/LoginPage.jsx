import { useState } from "react";
import { Link } from "react-router";
import { useAuthStore } from "../store/useAuthStore";
import { MessageCircleIcon, MailIcon, LockIcon, LoaderIcon, EyeIcon, EyeOffIcon, ArrowRightIcon } from "lucide-react";

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <div className="min-h-screen bg-base-100 flex">
      {/* Left — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-in">
          {/* Logo */}
          <Link to="/landing" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center shadow-glow">
              <MessageCircleIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-base-content font-bold text-xl">CatchUp</span>
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-base-content mb-2">Welcome back</h1>
            <p className="text-base-content/60">Sign in to continue chatting</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="label-auth">Email address</label>
              <div className="relative">
                <MailIcon className="input-auth-icon" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-auth"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label-auth">Password</label>
              <div className="relative">
                <LockIcon className="input-auth-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-auth pr-12"
                  placeholder="Your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content/70 transition-colors"
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="btn-primary-grad w-full flex items-center justify-center gap-2 py-3 mt-2"
            >
              {isLoggingIn ? (
                <LoaderIcon className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRightIcon className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-base-content/50 text-sm">Don't have an account? </span>
            <Link to="/signup" className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
              Sign up free
            </Link>
          </div>

          <div className="mt-4 text-center">
            <Link to="/landing" className="text-base-content/40 hover:text-base-content/60 text-xs transition-colors">
              ← Back to home
            </Link>
          </div>
        </div>
      </div>

      {/* Right — decorative */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />

        <div className="relative text-center max-w-sm">
          <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-violet-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-glow">
            <MessageCircleIcon className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Chat with everyone</h2>
          <p className="text-slate-400 text-base leading-relaxed">
            Real-time messages, voice notes, file sharing, group chats, and status updates — all in one place.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <span className="auth-badge">Free forever</span>
            <span className="auth-badge">End-to-end secure</span>
          </div>
        </div>
      </div>
    </div>
  );
}
