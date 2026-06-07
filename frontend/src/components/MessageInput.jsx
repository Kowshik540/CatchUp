/**
 * MessageInput — WhatsApp-style message composition bar
 * Emoji | text input | attach | camera | mic/send
 */
import { useRef, useState, useEffect, useCallback } from "react";
import useKeyboardSound from "../hooks/useKeyboardSound";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";
import {
  SmileIcon, SendIcon, XIcon, FileIcon, ImageIcon,
  MicIcon, StopCircleIcon, ReplyIcon, PaperclipIcon,
  CameraIcon,
} from "lucide-react";
import EmojiPicker from "./EmojiPicker";

/* ── Reply strip ──────────────────────────────────────────────────────── */
function ReplyStrip({ msg, onCancel }) {
  if (!msg) return null;
  const preview = msg.text
    ? msg.text.slice(0, 60) + (msg.text.length > 60 ? "…" : "")
    : msg.image ? "📷 Photo"
    : msg.document ? `📎 ${msg.document.name}`
    : msg.audio ? "🎤 Voice note" : "Message";

  return (
    <div className="flex items-center gap-2.5 px-4 py-2 border-b border-base-300/30 bg-base-200/40 animate-slide-down">
      <div className="w-0.5 h-8 bg-primary rounded-full flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-primary text-[11px] font-semibold">Reply</p>
        <p className="text-base-content/55 text-[12px] truncate">{preview}</p>
      </div>
      <button onClick={onCancel} className="btn-icon-sm flex-shrink-0 text-base-content/40 hover:text-error">
        <XIcon className="w-4 h-4" />
      </button>
    </div>
  );
}

/* ── Attachment menu ──────────────────────────────────────────────────── */
function AttachMenu({ onImage, onDoc, onClose }) {
  const items = [
    { icon: ImageIcon, label: "Photo", color: "bg-pink-500", action: onImage },
    { icon: FileIcon, label: "Document", color: "bg-indigo-500", action: onDoc },
  ];

  return (
    <div className="absolute bottom-16 left-12 z-50 flex flex-col-reverse gap-3 animate-slide-up">
      {items.map(({ icon: Icon, label, color, action }) => (
        <button
          key={label}
          onClick={() => { action(); onClose(); }}
          className="flex items-center gap-3 group animate-bubble-in"
        >
          <div className={`w-12 h-12 rounded-full ${color} flex items-center justify-center shadow-float text-white transition-transform group-hover:scale-105 group-active:scale-95`}>
            <Icon className="w-5 h-5" />
          </div>
          <span className="text-xs text-base-content/70 bg-base-200/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm">{label}</span>
        </button>
      ))}
    </div>
  );
}

export default function MessageInput() {
  const { playRandomKeyStrokeSound } = useKeyboardSound();
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [recordingTimer, setRecordingTimer] = useState(0);

  const fileInputRef = useRef(null);
  const docInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const textInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordIntervalRef = useRef(null);

  const { sendMessage, isSoundEnabled, selectedUser, selectedGroup, replyingTo, setReplyingTo } = useChatStore();
  const { socket } = useAuthStore();

  /* ── Typing emit ────────────────────────────────────────────────── */
  const emitTyping = useCallback(() => {
    if (!socket) return;
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      if (selectedUser) socket.emit("typing", { to: selectedUser._id });
      if (selectedGroup) socket.emit("groupTyping", { to: selectedGroup._id });
    }
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      if (selectedUser) socket.emit("stopTyping", { to: selectedUser._id });
      if (selectedGroup) socket.emit("groupStopTyping", { to: selectedGroup._id });
    }, 2000);
  }, [socket, selectedUser, selectedGroup]);

  const stopTyping = useCallback(() => {
    clearTimeout(typingTimerRef.current);
    if (isTypingRef.current && socket) {
      isTypingRef.current = false;
      if (selectedUser) socket.emit("stopTyping", { to: selectedUser._id });
      if (selectedGroup) socket.emit("groupStopTyping", { to: selectedGroup._id });
    }
  }, [socket, selectedUser, selectedGroup]);

  useEffect(() => {
    return () => { clearTimeout(typingTimerRef.current); stopTyping(); };
  }, [selectedUser, selectedGroup]);

  /* ── Close overlays on outside click ───────────────────────────── */
  useEffect(() => {
    const h = () => { setShowEmoji(false); setShowAttach(false); };
    if (showEmoji || showAttach) {
      // Delay to prevent immediate close on the toggle click
      const id = setTimeout(() => document.addEventListener("click", h, { once: true }), 50);
      return () => { clearTimeout(id); document.removeEventListener("click", h); };
    }
  }, [showEmoji, showAttach]);

  /* ── Drag & drop ────────────────────────────────────────────────── */
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    if (file.type.startsWith("image/")) loadImage(file);
    else if (file.size <= 10 * 1024 * 1024) loadDoc(file);
    else toast.error("File must be under 10MB");
  }, []);

  const loadImage = (file) => {
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const loadDoc = (file) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      setDocumentFile({ base64: reader.result, name: file.name, size: file.size, mimeType: file.type });
    reader.readAsDataURL(file);
  };

  /* ── Send ──────────────────────────────────────────────────────── */
  const handleSend = async (e) => {
    e?.preventDefault();
    const has = text.trim() || imagePreview || documentFile || audioBlob;
    if (!has) return;

    stopTyping();
    if (isSoundEnabled) playRandomKeyStrokeSound();
    setShowEmoji(false);
    setShowAttach(false);

    const payload = {};
    if (text.trim()) payload.text = text.trim();
    if (imagePreview) payload.image = imagePreview;
    if (documentFile) payload.document = documentFile;
    if (audioBlob) {
      const b64 = await new Promise((res) => {
        const r = new FileReader();
        r.onloadend = () => res(r.result);
        r.readAsDataURL(audioBlob);
      });
      payload.audio = b64;
      payload.audioDuration = audioDuration;
    }

    await sendMessage(payload);
    setText("");
    setImagePreview(null);
    setDocumentFile(null);
    setAudioBlob(null);
    setAudioDuration(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (docInputRef.current) docInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    textInputRef.current?.focus();
  };

  /* ── Voice recording ────────────────────────────────────────────── */
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      let secs = 0;

      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = () => {
        setAudioBlob(new Blob(audioChunksRef.current, { type: "audio/webm" }));
        setAudioDuration(secs);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      setIsRecording(true);
      setRecordingTimer(0);
      recordIntervalRef.current = setInterval(() => {
        secs++;
        setRecordingTimer(secs);
        if (secs >= 120) stopRecording();
      }, 1000);
    } catch {
      toast.error("Microphone access denied");
    }
  };

  const stopRecording = () => {
    clearInterval(recordIntervalRef.current);
    setIsRecording(false);
    if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
  };

  const cancelRecording = () => {
    clearInterval(recordIntervalRef.current);
    setIsRecording(false);
    setAudioBlob(null);
    setAudioDuration(0);
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stream?.getTracks().forEach((t) => t.stop());
      mediaRecorderRef.current.stop();
    }
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const hasContent = text.trim() || imagePreview || documentFile || audioBlob;

  return (
    <div
      className="flex-shrink-0 bg-base-100 border-t border-base-300/25 relative"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      {/* Reply strip */}
      {replyingTo && <ReplyStrip msg={replyingTo} onCancel={() => setReplyingTo(null)} />}

      {/* Image preview */}
      {imagePreview && (
        <div className="px-4 pt-2.5 animate-fade-up">
          <div className="relative inline-block">
            <img src={imagePreview} className="w-24 h-24 object-cover rounded-2xl border-2 border-primary/30" alt="" />
            <button
              onClick={() => { setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-error text-white flex items-center justify-center shadow-md active:scale-90 transition-transform"
              type="button"
            >
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Document preview */}
      {documentFile && (
        <div className="px-4 pt-2.5 animate-fade-up">
          <div className="inline-flex items-center gap-2 bg-base-200 rounded-2xl px-3 py-2.5 border border-base-300/50 max-w-[220px]">
            <FileIcon className="w-4 h-4 text-primary flex-shrink-0" />
            <span className="text-xs text-base-content/70 truncate">{documentFile.name}</span>
            <button
              onClick={() => { setDocumentFile(null); if (docInputRef.current) docInputRef.current.value = ""; }}
              className="text-base-content/30 hover:text-error transition-colors flex-shrink-0"
              type="button"
            >
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Audio preview */}
      {audioBlob && !isRecording && (
        <div className="px-4 pt-2.5 animate-fade-up">
          <div className="inline-flex items-center gap-2 bg-base-200 rounded-2xl px-3 py-2 border border-base-300/50">
            <MicIcon className="w-4 h-4 text-primary flex-shrink-0" />
            <audio src={URL.createObjectURL(audioBlob)} controls className="h-7 max-w-[180px]" />
            <span className="text-[11px] text-base-content/40 flex-shrink-0">{fmt(audioDuration)}</span>
            <button onClick={() => setAudioBlob(null)} className="text-base-content/30 hover:text-error transition-colors flex-shrink-0">
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main input row */}
      <div className="px-2 py-2">
        {isRecording ? (
          /* Recording indicator */
          <div className="flex items-center gap-2 animate-fade-up">
            <div className="flex-1 flex items-center gap-3 bg-base-200 rounded-full px-4 py-2.5 mx-1">
              <span className="w-2.5 h-2.5 bg-error rounded-full animate-pulse-gentle flex-shrink-0" />
              <span className="text-error font-mono text-[13px] font-semibold">{fmt(recordingTimer)}</span>
              <div className="flex-1 h-1.5 bg-error/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-error/60 rounded-full transition-all"
                  style={{ width: `${Math.min((recordingTimer / 120) * 100, 100)}%` }}
                />
              </div>
            </div>
            <button onClick={cancelRecording} className="btn-icon text-base-content/50 hover:text-error" title="Cancel">
              <XIcon className="w-5 h-5" />
            </button>
            <button
              onClick={stopRecording}
              className="w-11 h-11 rounded-full bg-error text-white flex items-center justify-center shadow-float active:scale-90 transition-all"
              title="Stop recording"
            >
              <StopCircleIcon className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex items-end gap-1.5">
            {/* Emoji */}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setShowEmoji((v) => !v); setShowAttach(false); }}
              className={`btn-icon ${showEmoji ? "text-primary" : ""}`}
              aria-label="Emoji"
            >
              <SmileIcon className="w-[22px] h-[22px]" />
            </button>

            {/* Text input */}
            <div className="flex-1 bg-base-200 rounded-[24px] flex items-center px-1 gap-1 min-h-[44px]">
              <input
                ref={textInputRef}
                type="text"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  emitTyping();
                  if (isSoundEnabled) playRandomKeyStrokeSound();
                }}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) handleSend(e); }}
                className="flex-1 bg-transparent py-2.5 px-3 text-[14px] text-base-content placeholder-base-content/30 focus:outline-none leading-relaxed"
                placeholder="Message"
              />

              {/* Camera (opens image picker from camera) */}
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className={`btn-icon-sm ${imagePreview ? "text-primary" : ""}`}
                aria-label="Camera"
              >
                <CameraIcon className="w-5 h-5" />
              </button>

              {/* Attach */}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setShowAttach((v) => !v); setShowEmoji(false); }}
                className={`btn-icon-sm ${showAttach ? "text-primary" : ""} ${documentFile || imagePreview ? "text-primary" : ""}`}
                aria-label="Attach"
              >
                <PaperclipIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Hidden file inputs */}
            <input type="file" accept="image/*" ref={fileInputRef} onChange={(e) => { const f = e.target.files[0]; if (f) loadImage(f); }} className="hidden" />
            <input type="file" accept="image/*" capture="environment" ref={cameraInputRef} onChange={(e) => { const f = e.target.files[0]; if (f) loadImage(f); }} className="hidden" />
            <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.mp4,.mp3,.csv" ref={docInputRef} onChange={(e) => { const f = e.target.files[0]; if (f) { if (f.size > 10 * 1024 * 1024) { toast.error("Max 10MB"); return; } loadDoc(f); } }} className="hidden" />

            {/* Send / Mic */}
            {hasContent ? (
              <button
                type="submit"
                className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center shadow-float hover:bg-primary/90 active:scale-90 transition-all flex-shrink-0 ripple-btn"
                aria-label="Send"
              >
                <SendIcon className="w-5 h-5 ml-0.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center shadow-float hover:bg-primary/90 active:scale-90 transition-all flex-shrink-0 ripple-btn"
                aria-label="Voice note"
              >
                <MicIcon className="w-5 h-5" />
              </button>
            )}
          </form>
        )}
      </div>

      {/* Emoji picker */}
      {showEmoji && (
        <div onClick={(e) => e.stopPropagation()}>
          <EmojiPicker
            onSelect={(emoji) => { setText((t) => t + emoji); textInputRef.current?.focus(); }}
            onClose={() => setShowEmoji(false)}
          />
        </div>
      )}

      {/* Attach menu */}
      {showAttach && (
        <div onClick={(e) => e.stopPropagation()}>
          <AttachMenu
            onImage={() => fileInputRef.current?.click()}
            onDoc={() => docInputRef.current?.click()}
            onClose={() => setShowAttach(false)}
          />
        </div>
      )}
    </div>
  );
}


