import { MessageCircleIcon } from "lucide-react";

function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-base-100 gap-4">
      <div className="relative">
        <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center shadow-glow animate-pulse-slow">
          <MessageCircleIcon className="w-8 h-8 text-white" />
        </div>
        {/* Spinning ring */}
        <div className="absolute -inset-1.5 rounded-2xl border-2 border-primary/30 border-t-primary animate-spin" style={{ borderRadius: "18px" }} />
      </div>
      <p className="text-base-content/40 text-sm font-medium">Loading CatchUp...</p>
    </div>
  );
}

export default PageLoader;
