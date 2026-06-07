/**
 * PageLoader — Premium full-screen loading state
 */
export default function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-[100dvh] w-screen bg-base-100 gap-5 select-none">
      {/* Logo mark */}
      <div className="relative">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-glow">
          <svg viewBox="0 0 32 32" fill="none" className="w-11 h-11">
            <path
              d="M8 10C8 8.9 8.9 8 10 8H22C23.1 8 24 8.9 24 10V18C24 19.1 23.1 20 22 20H17L13 24V20H10C8.9 20 8 19.1 8 18V10Z"
              fill="white"
            />
            <circle cx="12" cy="14" r="1.5" fill="rgba(0,168,132,0.8)" />
            <circle cx="16" cy="14" r="1.5" fill="rgba(0,168,132,0.8)" />
            <circle cx="20" cy="14" r="1.5" fill="rgba(0,168,132,0.8)" />
          </svg>
        </div>
        {/* Spinning ring */}
        <div
          className="absolute -inset-2 rounded-[26px] border-2 border-primary/20 border-t-primary animate-spin"
          style={{ borderRadius: "28px" }}
        />
      </div>

      {/* Brand name */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-base-content tracking-tight">CatchUp</h1>
        <p className="text-base-content/40 text-xs mt-1 animate-pulse-gentle">Loading your chats…</p>
      </div>

      {/* Loading dots */}
      <div className="flex gap-1.5">
        {[0, 200, 400].map((delay) => (
          <div
            key={delay}
            className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce-sm"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
