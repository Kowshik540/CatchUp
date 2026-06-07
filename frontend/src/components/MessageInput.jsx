import { useRef, useState, useEffect, useCallback } from "react";
import useKeyboardSound from "../hooks/useKeyboardSound";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";
import {
  ImageIcon, SendIcon, XIcon, FileIcon, MicIcon,
  StopCircleIcon, SmileIcon, ReplyIcon,
} from "lucide-react";
import EmojiPicker from "./EmojiPicker";

/* ── Reply preview strip ────────────────────────────────────────────────── */
function ReplyPreview({ msg, onCancel }) {
  if (!msg) return null;
  const preview = msg.text
    ? msg.text.slice(0, 60) + (msg.text.length > 60 ? "…" : "")
    : msg.image ? "📷 Photo"
    : msg.document ? `📎 ${msg.document.name}`
    : msg.audio ? "🎤 Voice note" : "";

  return (
    <div className="flex items-center gap-2 bg-primary/5 border-l-2 border-primary rounded-r-xl px-3 py-2 mx-3 mb-1">
      <ReplyIcon className="w-3.5 h-3.5 text-primary flex-shrink-0" />
      <span className="text-xs text-base-content/60 flex-1 truncate">{preview}</span>
      <button onClick={onCancel} className="text-base-content/30 hover:text-error transition-colors flex-shrink-0">
        <XIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default function MessageInput() {
  const { playRandomKeyStrokeSound } = useKeyboardSound();
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [recordingTimer, setRecordingTimer] = useState(0);

  const fileInputRef = useRef(null);
  const docInputRef = useRef(null);
  const textInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordIntervalRef = useRef(null);

  const { sendMessage, isSoundEnabled, selectedUser, selectedGroup, replyingTo, setReplyingTo } = useChatStore();
  const { socket } = useAuthStore();

  /* ── Typing indicator ─────────────────────────────────────────────── */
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

  /* ── Drag & drop ─────────────────────────────────────────────────── */
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    } else if (file.size <= 10 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onloadend = () =>
        setDocumentFile({ base64: reader.result, name: file.name, size: file.size, mimeType: file.type });
      reader.readAsDataURL(file);
    } else {
      toast.error("File must be under 10MB");
    }
  }, []);

  /* ── Send ─────────────────────────────────────────────────────────── */
  const handleSend = async (e) => {
    e?.preventDefault();
    const hasContent = text.trim() || imagePreview || documentFile || audioBlob;
    if (!hasContent) return;

    stopTyping();
    if (isSoundEnabled) playRandomKeyStrokeSound();

    const payload = {};
    if (text.trim()) payload.text = text.trim();
    if (imagePreview) payload.image = imagePreview;
    if (documentFile) payload.document = documentFile;
    if (audioBlob) {
      const b64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(audioBlob);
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
    setShowEmoji(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (docInputRef.current) docInputRef.current.value = "";
    textInputRef.current?.focus();
  };

  /* ── File handlers ───────────────────────────────────────────────── */
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please select an image"); return; }
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleDocChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error("File must be under 10MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () =>
      setDocumentFile({ base64: reader.result, name: file.name, size: file.size, mimeType: file.type });
    reader.readAsDataURL(file);
  };

  /* ── Voice recording ─────────────────────────────────────────────── */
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
      className="flex-shrink-0 border-t border-base-300/40 bg-base-100/80 backdrop-blur-sm relative"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      {/* Reply strip */}
      {replyingTo && (
        <div className="pt-2">
          <ReplyPreview msg={replyingTo} onCancel={() => setReplyingTo(null)} />
        </div>
      )}

      {/* Image preview */}
      {imagePreview && (
        <div className="px-4 pt-2">
          <div className="relative inline-block">
            <img src={imagePreview} alt="Preview" className="w-20 h-20 object-cover rounded-xl border border-base-300/50" />
            <button
              onClick={() => { setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-error flex items-center justify-center text-white"
              type="button"
            >
              <XIcon className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Document preview */}
      {documentFile && (
        <div className="px-4 pt-2">
          <div className="inline-flex items-center gap-2 bg-base-200 rounded-xl px-3 py-2 border border-base-300/50">
            <FileIcon className="w-4 h-4 text-primary" />
            <span className="text-xs text-base-content/70 max-w-[160px] truncate">{documentFile.name}</span>
            <button onClick={() => { setDocumentFile(null); if (docInputRef.current) docInputRef.current.value = ""; }}
              className="text-base-content/40 hover:text-error transition-colors ml-1" type="button">
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Audio preview */}
      {audioBlob && !isRecording && (
        <div className="px-4 pt-2">
          <div className="inline-flex items-center gap-2 bg-base-200 rounded-xl px-3 py-2 border border-base-300/50">
            <MicIcon className="w-4 h-4 text-primary" />
            <audio src={URL.createObjectURL(audioBlob)} controls className="h-7 max-w-[160px]" />
            <span className="text-xs text-base-content/50">{fmt(audioDuration)}</span>
            <button onClick={() => setAudioBlob(null)} className="text-base-content/40 hover:text-error transition-colors">
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="p-3">
        {/* Recording UI */}
        {isRecording ? (
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2.5 bg-base-200/60 border border-error/30 rounded-2xl px-4 py-2.5">
              <span className="w-2 h-2 bg-error rounded-full animate-pulse flex-shrink-0" />
              <span className="text-error text-sm font-mono font-medium">{fmt(recordingTimer)}</span>
              <span className="text-base-content/50 text-sm">Recording voice note...</span>
            </div>
            <button onClick={cancelRecording} className="p-2.5 rounded-xl bg-base-200 text-base-content/50 hover:text-error transition-colors" title="Cancel">
              <XIcon className="w-5 h-5" />
            </button>
            <button onClick={stopRecording} className="p-2.5 rounded-xl bg-error/15 text-error hover:bg-error/25 transition-colors" title="Stop">
              <StopCircleIcon className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex items-end gap-2">
            {/* Emoji */}
            <button
              type="button"
              onClick={() => setShowEmoji((v) => !v)}
              className={`btn-ghost-sm flex-shrink-0 ${showEmoji ? "text-primary bg-primary/10" : ""}`}
              aria-label="Emoji"
            >
              <SmileIcon className="w-5 h-5" />
            </button>

            {/* Text input */}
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
              className="msg-input"
              placeholder="Type a message..."
            />

            {/* Hidden file inputs */}
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
            <input
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.mp4,.mp3,.csv"
              ref={docInputRef}
              onChange={handleDocChange}
              className="hidden"
            />

            {/* Image attach */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`btn-ghost-sm flex-shrink-0 ${imagePreview ? "text-primary bg-primary/10" : ""}`}
              aria-label="Attach image"
            >
              <ImageIcon className="w-5 h-5" />
            </button>

            {/* Document attach */}
            <button
              type="button"
              onClick={() => docInputRef.current?.click()}
              className={`btn-ghost-sm flex-shrink-0 ${documentFile ? "text-primary bg-primary/10" : ""}`}
              aria-label="Attach file"
            >
              <FileIcon className="w-5 h-5" />
            </button>

            {/* Send or Mic */}
            {hasContent ? (
              <button
                type="submit"
                className="btn-primary-grad p-2.5 flex-shrink-0 !px-3 !py-2.5"
                aria-label="Send message"
              >
                <SendIcon className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="btn-ghost-sm flex-shrink-0 hover:text-primary"
                aria-label="Record voice note"
              >
                <MicIcon className="w-5 h-5" />
              </button>
            )}
          </form>
        )}
      </div>

      {/* Emoji picker */}
      {showEmoji && (
        <EmojiPicker
          onSelect={(emoji) => { setText((t) => t + emoji); textInputRef.current?.focus(); }}
          onClose={() => setShowEmoji(false)}
        />
      )}
    </div>
  );
}
