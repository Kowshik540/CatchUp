import { useRef, useState, useEffect } from "react";
import useKeyboardSound from "../hooks/useKeyboardSound";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";
import {
  ImageIcon, SendIcon, XIcon, FileIcon, MicIcon, StopCircleIcon,
  SmileIcon, ReplyIcon,
} from "lucide-react";
import EmojiPicker from "./EmojiPicker";

function ReplyPreview({ msg, onCancel }) {
  if (!msg) return null;
  const preview = msg.text
    ? msg.text.slice(0, 60) + (msg.text.length > 60 ? "..." : "")
    : msg.image
    ? "📷 Photo"
    : msg.document
    ? `📄 ${msg.document.name}`
    : msg.audio
    ? "🎤 Voice note"
    : "";

  return (
    <div className="max-w-3xl mx-auto mb-2 flex items-center gap-2 bg-slate-800/60 border-l-2 border-cyan-500 rounded-lg px-3 py-2">
      <ReplyIcon className="w-4 h-4 text-cyan-400 flex-shrink-0" />
      <span className="text-xs text-slate-400 flex-1 truncate">{preview}</span>
      <button onClick={onCancel} className="text-slate-500 hover:text-red-400 transition-colors">
        <XIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function MessageInput() {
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
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordIntervalRef = useRef(null);

  const { sendMessage, isSoundEnabled, selectedUser, selectedGroup, replyingTo, setReplyingTo } = useChatStore();
  const { socket } = useAuthStore();

  const emitTyping = () => {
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
  };

  useEffect(() => {
    return () => {
      clearTimeout(typingTimerRef.current);
      if (isTypingRef.current && socket) {
        if (selectedUser) socket.emit("stopTyping", { to: selectedUser._id });
        if (selectedGroup) socket.emit("groupStopTyping", { to: selectedGroup._id });
      }
    };
  }, [selectedUser, selectedGroup, socket]);

  const stopTyping = () => {
    clearTimeout(typingTimerRef.current);
    if (isTypingRef.current && socket) {
      isTypingRef.current = false;
      if (selectedUser) socket.emit("stopTyping", { to: selectedUser._id });
      if (selectedGroup) socket.emit("groupStopTyping", { to: selectedGroup._id });
    }
  };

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
      const reader = new FileReader();
      const b64 = await new Promise((resolve) => {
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
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (docInputRef.current) docInputRef.current.value = "";
  };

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
    const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
    if (file.size > MAX_SIZE) { toast.error("File must be under 10MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () => {
      setDocumentFile({ base64: reader.result, name: file.name, size: file.size, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      let secs = 0;

      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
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
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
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

  const formatSecs = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="border-t border-slate-700/50 relative">
      {/* Reply preview */}
      {replyingTo && (
        <div className="px-4 pt-2">
          <ReplyPreview msg={replyingTo} onCancel={() => setReplyingTo(null)} />
        </div>
      )}

      {/* Image preview */}
      {imagePreview && (
        <div className="px-4 pt-2">
          <div className="max-w-3xl mx-auto">
            <div className="relative inline-block">
              <img src={imagePreview} alt="Preview" className="w-20 h-20 object-cover rounded-lg border border-slate-700" />
              <button
                onClick={() => { setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center"
                type="button"
              >
                <XIcon className="w-3 h-3 text-white" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document preview */}
      {documentFile && (
        <div className="px-4 pt-2">
          <div className="max-w-3xl mx-auto">
            <div className="relative inline-flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-2 border border-slate-700">
              <FileIcon className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-slate-300 max-w-[150px] truncate">{documentFile.name}</span>
              <button
                onClick={() => { setDocumentFile(null); if (docInputRef.current) docInputRef.current.value = ""; }}
                className="text-slate-500 hover:text-red-400"
                type="button"
              >
                <XIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audio preview */}
      {audioBlob && !isRecording && (
        <div className="px-4 pt-2">
          <div className="max-w-3xl mx-auto flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-2 border border-slate-700">
            <MicIcon className="w-4 h-4 text-cyan-400" />
            <audio src={URL.createObjectURL(audioBlob)} controls className="h-8 flex-1" />
            <span className="text-xs text-slate-400">{formatSecs(audioDuration)}</span>
            <button onClick={() => setAudioBlob(null)} className="text-slate-500 hover:text-red-400">
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="p-3">
        {/* Recording state */}
        {isRecording ? (
          <div className="max-w-3xl mx-auto flex items-center gap-3">
            <div className="flex-1 flex items-center gap-2 bg-slate-800/50 border border-red-500/50 rounded-xl px-4 py-2.5">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-red-400 text-sm font-mono">{formatSecs(recordingTimer)}</span>
              <span className="text-slate-400 text-sm">Recording...</span>
            </div>
            <button
              onClick={cancelRecording}
              className="p-2.5 rounded-xl bg-slate-700 text-slate-400 hover:text-red-400 transition-colors"
            >
              <XIcon className="w-5 h-5" />
            </button>
            <button
              onClick={stopRecording}
              className="p-2.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
            >
              <StopCircleIcon className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="max-w-3xl mx-auto flex gap-2 items-center">
            {/* Emoji toggle */}
            <button
              type="button"
              onClick={() => setShowEmoji((v) => !v)}
              className={`p-2.5 rounded-xl transition-colors flex-shrink-0 ${showEmoji ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-800/50 text-slate-400 hover:text-slate-200"}`}
              aria-label="Emoji"
            >
              <SmileIcon className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                emitTyping();
                if (isSoundEnabled) playRandomKeyStrokeSound();
              }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) handleSend(e); }}
              className="flex-1 bg-slate-800/50 border border-slate-700/50 rounded-xl py-2.5 px-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 text-sm"
              placeholder="Type a message..."
            />

            {/* Hidden inputs */}
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
            <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.mp4,.mp3" ref={docInputRef} onChange={handleDocChange} className="hidden" />

            {/* Attachments dropdown area — image */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`p-2.5 rounded-xl transition-colors flex-shrink-0 ${imagePreview ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-800/50 text-slate-400 hover:text-slate-200"}`}
              aria-label="Image"
            >
              <ImageIcon className="w-5 h-5" />
            </button>

            {/* Document */}
            <button
              type="button"
              onClick={() => docInputRef.current?.click()}
              className={`p-2.5 rounded-xl transition-colors flex-shrink-0 ${documentFile ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-800/50 text-slate-400 hover:text-slate-200"}`}
              aria-label="Attach file"
            >
              <FileIcon className="w-5 h-5" />
            </button>

            {/* Mic or Send */}
            {text.trim() || imagePreview || documentFile || audioBlob ? (
              <button
                type="submit"
                className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-xl px-4 py-2.5 hover:from-cyan-600 hover:to-cyan-700 transition-all flex-shrink-0"
                aria-label="Send"
              >
                <SendIcon className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="p-2.5 rounded-xl bg-slate-800/50 text-slate-400 hover:text-cyan-400 transition-colors flex-shrink-0"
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
          onSelect={(emoji) => { setText((t) => t + emoji); setShowEmoji(false); }}
          onClose={() => setShowEmoji(false)}
        />
      )}
    </div>
  );
}

export default MessageInput;
