import { useState } from "react";
import { Link } from "react-router";
import { useAuthStore } from "../store/useAuthStore";
import { MessageCircleIcon, MailIcon, LockIcon, UserIcon, LoaderIcon, EyeIcon, EyeOffIcon, ArrowRightIcon } from "lucide-react";

export default function SignUpPage() {
  const [formData, setFormData] = useState({ fullName: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const { signup, isSigningUp } = useAuthStore();

  const calcStrength = (pw) => {
    let s = 0;
    if (pw.length >= 6) s++;
    if (pw.length >= 10) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^a-zA-Z0-9]/.test(pw)) s++;
    return s;
  };

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong", "Very strong"];
  const strengthColor = ["", "bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500", "bg-emerald-500"];

  const handleSubmit = (e) => {
    e.preventDefault();
    signup(formData);
  };

  return (
    <div className="min-h-screen bg-base-100 flex">
      {/* Left — decorative */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />

        <div className="relative text-center max-w-sm">
          <div className="grid grid-cols-3 gap-3 mb-8">
            {["💬","📎","🎤","👥","⭐","🔔","🖼️","✉️","🌐"].map((emoji, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center text-2xl hover:-translate-y-1 transition-transform">
                {emoji}
              </div>
            ))}
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Join millions of people</h2>
          <p className="text-slate-400 text-base leading-relaxed">
            Start chatting with friends, create groups, and share your world.
          </p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-in">
          <Link to="/landing" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center shadow-glow">
              <MessageCircleIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-base-content font-bold text-xl">CatchUp</span>
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-base-content mb-2">Create account</h1>
            <p className="text-base-content/60">Start your messaging journey</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="label-auth">Full name</label>
              <div className="relative">
                <UserIcon className="input-auth-icon" />
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="input-auth"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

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
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value });
                    setPasswordStrength(calcStrength(e.target.value));
                  }}
                  className="input-auth pr-12"
                  placeholder="At least 6 characters"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content/70 transition-colors"
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength bar */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          i <= passwordStrength ? strengthColor[passwordStrength] : "bg-base-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className={`text-xs mt-1 ${passwordStrength <= 2 ? "text-orange-400" : "text-green-400"}`}>
                    {strengthLabel[passwordStrength]}
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSigningUp}
              className="btn-primary-grad w-full flex items-center justify-center gap-2 py-3 mt-2"
            >
              {isSigningUp ? (
                <LoaderIcon className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRightIcon className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-base-content/50 text-sm">Already have an account? </span>
            <Link to="/login" className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
              Sign in
            </Link>
          </div>

          <p className="mt-4 text-center text-base-content/30 text-xs">
            By signing up, you agree to our Terms of Service
          </p>
        </div>
      </div>
    </div>
  );
}
