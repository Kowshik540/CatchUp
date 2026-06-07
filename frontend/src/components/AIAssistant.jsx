import { useState, useRef, useEffect } from "react";
import {
  XIcon, SendIcon, BotIcon, SparklesIcon, LoaderIcon,
  LanguagesIcon, PencilIcon, ZapIcon, CopyIcon, CheckIcon,
} from "lucide-react";
import { axiosInstance } from "../lib/axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import toast from "react-hot-toast";

const SUGGESTIONS = [
  { icon: SparklesIcon, label: "Write a message", prompt: "Help me write a professional message to..." },
  { icon: ZapIcon, label: "Explain code", prompt: "Explain this code:\n```\n// paste your code here\n```" },
  { icon: LanguagesIcon, label: "Translate text", prompt: "Translate this to Spanish: " },
  { icon: PencilIcon, label: "Improve writing", prompt: "Improve this text: " },
];

function Message({ msg }) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === "user";

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center flex-shrink-0 mt-0.5">
          <BotIcon className="w-4 h-4 text-white" />
        </div>
      )}

      <div className={`max-w-[85%] ${isUser ? "order-first" : ""}`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? "bubble-sent ml-auto"
            : "bg-base-200 border border-base-300/30 text-base-content"
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
          ) : (
            <div className="prose prose-sm max-w-none text-base-content prose-headings:text-base-content prose-code:bg-base-300/60 prose-code:text-primary prose-pre:bg-base-300/40 prose-blockquote:border-primary prose-p:my-1 prose-li:my-0.5">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && (
          <button
            onClick={handleCopy}
            className="mt-1 flex items-center gap-1 text-[10px] text-base-content/30 hover:text-base-content/60 transition-colors ml-1"
          >
            {copied ? <CheckIcon className="w-3 h-3 text-success" /> : <CopyIcon className="w-3 h-3" />}
            {copied ? "Copied!" : "Copy"}
          </button>
        )}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5 flex-shrink-0">
          <span className="text-primary text-xs font-bold">You</span>
        </div>
      )}
    </div>
  );
}

export default function AIAssistant({ onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm **CatchUp AI** 🤖\n\nI can help you with writing, code, translations, and more. What can I do for you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState("chat"); // "chat" | "translate" | "improve"
  const [translateTarget, setTranslateTarget] = useState("Spanish");
  const [improveMode, setImproveMode] = useState("grammar");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    setInput("");
    const userMsg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      let reply = "";

      if (activeMode === "translate") {
        const res = await axiosInstance.post("/ai/translate", { text, targetLanguage: translateTarget });
        reply = res.data.translation;
      } else if (activeMode === "improve") {
        const res = await axiosInstance.post("/ai/improve", { text, mode: improveMode });
        reply = res.data.improved;
      } else {
        const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
        const res = await axiosInstance.post("/ai/chat", { message: text, history });
        reply = res.data.reply;
      }

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      const errMsg = err.response?.data?.reply || "Sorry, something went wrong. Please try again.";
      setMessages((prev) => [...prev, { role: "assistant", content: errMsg }]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSuggestion = (prompt) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const clearChat = () => {
    setMessages([{ role: "assistant", content: "Chat cleared! How can I help you?" }]);
  };

  const IMPROVE_MODES = ["grammar", "formal", "casual", "shorter", "longer"];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-base-100 border-l border-base-300/50 shadow-glass flex flex-col animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-base-300/40 bg-base-200/60 flex-shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center">
          <BotIcon className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base-content font-semibold text-sm">CatchUp AI</h3>
          <p className="text-base-content/40 text-xs">Powered by AI</p>
        </div>
        <div className="flex gap-1">
          <button onClick={clearChat} className="btn-ghost-sm text-xs px-2 py-1 !rounded-lg">Clear</button>
          <button onClick={onClose} className="btn-ghost-sm"><XIcon className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Mode selector */}
      <div className="flex gap-1 px-3 py-2 bg-base-200/40 border-b border-base-300/30 flex-shrink-0 overflow-x-auto">
        {["chat", "translate", "improve"].map((m) => (
          <button
            key={m}
            onClick={() => setActiveMode(m)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium capitalize whitespace-nowrap transition-colors ${
              activeMode === m ? "bg-primary/15 text-primary" : "text-base-content/50 hover:text-base-content"
            }`}
          >
            {m}
          </button>
        ))}

        {activeMode === "translate" && (
          <select
            value={translateTarget}
            onChange={(e) => setTranslateTarget(e.target.value)}
            className="ml-1 text-xs bg-base-300/60 border border-base-300/60 rounded-lg px-2 text-base-content focus:outline-none"
          >
            {["Spanish","French","German","Hindi","Telugu","Arabic","Chinese","Japanese","Portuguese"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        )}

        {activeMode === "improve" && (
          <div className="flex gap-0.5 ml-1">
            {IMPROVE_MODES.map((m) => (
              <button
                key={m}
                onClick={() => setImproveMode(m)}
                className={`text-[10px] px-2 py-1 rounded-lg capitalize transition-colors ${improveMode === m ? "bg-primary/15 text-primary" : "text-base-content/40 hover:text-base-content"}`}
              >
                {m}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.map((msg, i) => <Message key={i} msg={msg} />)}

        {isLoading && (
          <div className="flex gap-3 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center flex-shrink-0">
              <BotIcon className="w-4 h-4 text-white" />
            </div>
            <div className="px-4 py-3 bg-base-200 border border-base-300/30 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1 items-center">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Suggestions for empty state */}
        {messages.length === 1 && !isLoading && (
          <div className="grid grid-cols-2 gap-2 mt-2">
            {SUGGESTIONS.map(({ icon: Icon, label, prompt }) => (
              <button
                key={label}
                onClick={() => handleSuggestion(prompt)}
                className="flex flex-col items-start gap-1.5 p-3 bg-base-200/60 border border-base-300/40 rounded-xl hover:bg-base-300/50 transition-colors text-left"
              >
                <Icon className="w-4 h-4 text-primary" />
                <span className="text-base-content/70 text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-base-300/40 p-3 flex gap-2 flex-shrink-0 bg-base-100/80 backdrop-blur-sm">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
          placeholder={
            activeMode === "translate" ? `Text to translate to ${translateTarget}...` :
            activeMode === "improve" ? "Text to improve..." :
            "Ask me anything..."
          }
          className="msg-input text-sm"
          disabled={isLoading}
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim() || isLoading}
          className="btn-primary-grad !px-3 !py-2.5 flex-shrink-0"
        >
          {isLoading ? <LoaderIcon className="w-4 h-4 animate-spin" /> : <SendIcon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
