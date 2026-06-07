import { Link } from "react-router";
import { useAuthStore } from "../store/useAuthStore";
import {
  MessageCircleIcon, ZapIcon, ShieldIcon, UsersIcon, ImageIcon,
  MicIcon, FileIcon, SmileIcon, CheckCheckIcon, StarIcon,
  ArrowRightIcon, GithubIcon, TwitterIcon, GlobeIcon,
  PhoneIcon, VideoIcon, BellIcon, SearchIcon,
} from "lucide-react";

const FEATURES = [
  {
    icon: MessageCircleIcon,
    title: "Real-time Messaging",
    desc: "Instant message delivery with read receipts, typing indicators, and online presence.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    icon: UsersIcon,
    title: "Group Chats",
    desc: "Create groups with admin controls, add/remove members, and broadcast to everyone.",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    icon: ZapIcon,
    title: "Status Updates",
    desc: "Share 24-hour disappearing status updates with photos and text.",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  {
    icon: MicIcon,
    title: "Voice Notes",
    desc: "Record and send voice messages up to 2 minutes with a built-in audio player.",
    color: "text-pink-400",
    bg: "bg-pink-500/10",
  },
  {
    icon: FileIcon,
    title: "File Sharing",
    desc: "Share PDFs, documents, ZIP files, and more — up to 10 MB per file.",
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    icon: ShieldIcon,
    title: "Secure & Private",
    desc: "JWT authentication, HTTP-only cookies, rate limiting, and bot protection via Arcjet.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    icon: SmileIcon,
    title: "Emoji Reactions",
    desc: "React to messages with emoji. Reply, forward, star, edit, and delete with ease.",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    icon: ImageIcon,
    title: "Media Messages",
    desc: "Send images with preview, full-screen view, and one-click download.",
    color: "text-teal-400",
    bg: "bg-teal-500/10",
  },
];

const STATS = [
  { value: "< 50ms", label: "Message latency" },
  { value: "10 MB", label: "Max file size" },
  { value: "24h", label: "Status duration" },
  { value: "256", label: "Max group size*" },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Create your account",
    desc: "Sign up with email and password. A welcome email is sent automatically.",
  },
  {
    step: "2",
    title: "Find your contacts",
    desc: "Search users by name or email and send a contact request.",
  },
  {
    step: "3",
    title: "Start chatting",
    desc: "Once accepted, chat in real-time with messages, media, and voice notes.",
  },
];

function FeatureCard({ icon: Icon, title, desc, color, bg }) {
  return (
    <div className="group p-6 rounded-2xl bg-slate-800/40 border border-slate-700/50 hover:border-cyan-500/30 hover:bg-slate-800/70 transition-all duration-300 hover:-translate-y-1">
      <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center mb-4`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <h3 className="text-slate-200 font-semibold mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

function MockChatUI() {
  return (
    <div className="relative w-full max-w-sm mx-auto">
      {/* Glow effects */}
      <div className="absolute -top-8 -right-8 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-violet-500/20 rounded-full blur-3xl" />

      <div className="relative bg-slate-800/80 backdrop-blur-xl border border-slate-700/60 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 bg-slate-700/40 border-b border-slate-700/50">
          <div className="avatar online">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center text-white text-sm font-bold">S</div>
          </div>
          <div className="flex-1">
            <p className="text-slate-200 text-sm font-medium">Sarah Chen</p>
            <p className="text-green-400 text-xs">Online</p>
          </div>
          <PhoneIcon className="w-4 h-4 text-slate-400" />
          <VideoIcon className="w-4 h-4 text-slate-400 ml-2" />
        </div>

        {/* Messages */}
        <div className="p-4 space-y-3 min-h-[200px]">
          <div className="chat chat-start">
            <div className="chat-bubble bg-slate-700 text-slate-200 text-xs max-w-[180px]">
              Hey! Did you see the new features? 🚀
            </div>
          </div>
          <div className="chat chat-end">
            <div className="chat-bubble bg-gradient-to-br from-cyan-500 to-cyan-600 text-white text-xs max-w-[180px]">
              Yes! The voice notes are amazing 🎤
            </div>
          </div>
          <div className="chat chat-start">
            <div className="chat-bubble bg-slate-700 text-slate-200 text-xs max-w-[180px] flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce-sm" style={{ animationDelay: "0ms" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce-sm" style={{ animationDelay: "150ms" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce-sm" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Input */}
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-700/30 border-t border-slate-700/50">
          <SmileIcon className="w-5 h-5 text-slate-400 flex-shrink-0" />
          <div className="flex-1 bg-slate-700/50 rounded-xl px-3 py-2">
            <p className="text-slate-500 text-xs">Type a message...</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center">
            <MessageCircleIcon className="w-4 h-4 text-white" />
          </div>
        </div>
      </div>

      {/* Floating badges */}
      <div className="absolute -top-3 -left-6 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 flex items-center gap-2 shadow-xl animate-fade-in">
        <CheckCheckIcon className="w-4 h-4 text-blue-400" />
        <span className="text-slate-300 text-xs font-medium">Message read</span>
      </div>
      <div className="absolute -bottom-3 -right-6 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 flex items-center gap-2 shadow-xl animate-fade-in">
        <BellIcon className="w-4 h-4 text-cyan-400" />
        <span className="text-slate-300 text-xs font-medium">New message!</span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { authUser } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      {/* ── Navbar ────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center">
              <MessageCircleIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">CatchUp</span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <a href="#features" className="hover:text-cyan-400 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">How it works</a>
            <a href="#stats" className="hover:text-cyan-400 transition-colors">Stats</a>
          </div>

          <div className="flex items-center gap-3">
            {authUser ? (
              <Link to="/" className="btn-primary-grad text-sm py-2 px-5">
                Open App
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-slate-300 hover:text-white text-sm transition-colors">
                  Sign In
                </Link>
                <Link to="/signup" className="btn-primary-grad text-sm py-2 px-5">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-24 md:py-32 px-4">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-4 py-1.5 text-cyan-400 text-sm font-medium mb-6">
              <ZapIcon className="w-3.5 h-3.5" />
              Real-time · Secure · Beautiful
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Chat that feels{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">
                instant
              </span>
            </h1>

            <p className="text-slate-400 text-lg leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
              CatchUp combines the best of WhatsApp and Telegram — real-time messaging,
              group chats, status updates, voice notes, and file sharing in one beautiful app.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to={authUser ? "/" : "/signup"} className="btn-primary-grad text-base py-3 px-8 flex items-center justify-center gap-2">
                {authUser ? "Open App" : "Start for Free"}
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <a href="#features" className="flex items-center justify-center gap-2 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 rounded-xl px-8 py-3 text-base font-semibold transition-all duration-200 border border-slate-700">
                See Features
              </a>
            </div>

            <div className="mt-8 flex items-center gap-4 justify-center lg:justify-start text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <ShieldIcon className="w-4 h-4 text-green-500" />
                No spam ever
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <CheckCheckIcon className="w-4 h-4 text-blue-400" />
                Free forever
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <ZapIcon className="w-4 h-4 text-yellow-400" />
                Setup in 30s
              </span>
            </div>
          </div>

          {/* Right - Mock UI */}
          <div className="flex justify-center lg:justify-end py-8">
            <MockChatUI />
          </div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────── */}
      <section id="stats" className="py-16 px-4 border-y border-slate-800">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400 mb-1">
                {stat.value}
              </div>
              <div className="text-slate-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Everything you need to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">
                communicate
              </span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              From simple text to voice notes and file sharing — CatchUp has every messaging feature
              you'd expect from a world-class platform.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f) => (
              <FeatureCard key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-4 bg-slate-800/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Up and running in minutes
            </h2>
            <p className="text-slate-400 text-lg">Three steps to start chatting.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="relative text-center">
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden md:block absolute top-6 left-1/2 w-full h-px bg-gradient-to-r from-slate-700 to-transparent" />
                )}
                <div className="relative inline-flex w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 items-center justify-center text-white font-bold text-lg mb-4 shadow-glow">
                  {step.step}
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-16">
            <Link to={authUser ? "/" : "/signup"} className="btn-primary-grad text-base py-4 px-10 inline-flex items-center gap-2">
              {authUser ? "Open App" : "Create Free Account"}
              <ArrowRightIcon className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Screenshot section ────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Beautiful on every screen
          </h2>
          <p className="text-slate-400 mb-12">Fully responsive — works on desktop, tablet, and mobile.</p>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Desktop preview placeholder */}
            <div className="relative bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden aspect-video flex items-center justify-center">
              <div className="text-center p-8">
                <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <MessageCircleIcon className="w-8 h-8 text-cyan-400" />
                </div>
                <p className="text-slate-300 font-medium">Desktop View</p>
                <p className="text-slate-500 text-sm mt-1">Full sidebar + chat window</p>
              </div>
            </div>
            {/* Mobile preview placeholder */}
            <div className="relative bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden aspect-video flex items-center justify-center">
              <div className="text-center p-8">
                <div className="w-16 h-16 bg-violet-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <UsersIcon className="w-8 h-8 text-violet-400" />
                </div>
                <p className="text-slate-300 font-medium">Mobile View</p>
                <p className="text-slate-500 text-sm mt-1">Swipe navigation · WhatsApp-like</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-slate-800/80 to-slate-800/40 border border-slate-700/50 rounded-3xl p-12">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-violet-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-glow">
              <MessageCircleIcon className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to start chatting?
            </h2>
            <p className="text-slate-400 mb-8">
              Join CatchUp today. Free forever, no credit card needed.
            </p>
            <Link to={authUser ? "/" : "/signup"} className="btn-primary-grad text-base py-4 px-10 inline-flex items-center gap-2">
              {authUser ? "Open CatchUp" : "Get Started — It's Free"}
              <ArrowRightIcon className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-800 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center">
                <MessageCircleIcon className="w-4 h-4 text-white" />
              </div>
              <span className="text-slate-300 font-semibold">CatchUp</span>
              <span className="text-slate-600 text-sm ml-2">© 2025</span>
            </div>

            <div className="flex items-center gap-6 text-sm text-slate-500">
              <a href="#features" className="hover:text-slate-300 transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-slate-300 transition-colors">How it works</a>
              <Link to="/login" className="hover:text-slate-300 transition-colors">Sign In</Link>
              <Link to="/signup" className="hover:text-slate-300 transition-colors">Sign Up</Link>
            </div>

            <div className="flex items-center gap-4 text-slate-500">
              <a href="https://github.com/Kowshik540/CatchUp" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition-colors">
                <GithubIcon className="w-5 h-5" />
              </a>
            </div>
          </div>

          <p className="text-center text-slate-600 text-xs mt-8">
            * Group size limit is configurable. Built with React, Node.js, MongoDB, and Socket.IO.
          </p>
        </div>
      </footer>
    </div>
  );
}
