import { useState, useRef, useCallback } from "react";
import { SendIcon, ImageIcon, FileIcon, SmileIcon, XIcon, ReplyIcon } from "lucide-react";
import { useWorkspaceStore } from "../../store/useWorkspaceStore";
import { useAuthStore } from "../../store/useAuthStore";
import EmojiPicker from "../EmojiPicker";
import toast from "react-hot-toast";

export default function ChannelInput({ isAnnouncement }) {
  const { sendChannelMessage, activeWorkspace, activeChannel, replyingTo, setReplyingTo } = useWorkspaceStore();
  const { socket } = useAuthStore();

  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const fileRef = useRef(null);
  const docRef = useRef(null);
  const inputRef = useRef(null);
  const typingRef = useRef(null);

  // Announcement channels: check permission
  const { authUser } = useAuthStore();
  const myRole = activeWorkspace?.members?.find(
    (m) => (m.userId?._id || m.userId)?.toString() === authUser?._id
  )?.role;
  const canPost = !isAnnouncement || ["owner", "admin", "moderator"].includes(myRole);

  const handleSend = async (e) => {
    e?.preventDefault();
    const hasContent = text.trim() || imagePreview || docFile;
    if (!hasContent || !canPost) return;

    const payload = {};
    if (text.trim()) payload.text = text.trim();
    if (imagePreview) payload.image = imagePreview;
    if (docFile) payload.document = docFile;
    if (replyingTo) payload.replyTo = replyingTo._id;

    await sendChannelMessage(payload);
    setText("");
    setImagePreview(null);
    setDocFile(null);
    if (fileRef.current) fileRef.current.value = "";
    if (docRef.current) docRef.current.value = "";
    inputRef.current?.focus();
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Images only"); return; }
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleDoc = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error("Max 10MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () =>
      setDocFile({ base64: reader.result, name: file.name, size: file.size, mimeType: file.type });
    reader.readAsDataURL(file);
  };

  if (!canPost) {
    return (
      <div className="px-4 py-3 border-t border-base-300/40 text-center text-xs text-base-content/40 bg-base-100/50">
        Only admins can post in announcement channels
      </div>
    );
  }

  return (
    <div className="border-t border-base-300/40 bg-base-100/80 backdrop-blur-sm relative flex-shrink-0">
      {/* Reply strip */}
      {replyingTo && (
        <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 border-b border-primary/10">
          <ReplyIcon className="w-3.5 h-3.5 text-primary flex-shrink-0" />
          <span className="text-xs text-base-content/60 flex-1 truncate">
            Replying to {replyingTo.senderId?.fullName}: {replyingTo.text?.slice(0, 50) || "📷"}
          </span>
          <button onClick={() => setReplyingTo(null)} className="text-base-content/30 hover:text-error">
            <XIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Image preview */}
      {imagePreview && (
        <div className="px-4 pt-2">
          <div className="relative inline-block">
            <img src={imagePreview} className="w-16 h-16 object-cover rounded-xl border border-base-300/50" alt="preview" />
            <button
              onClick={() => { setImagePreview(null); if (fileRef.current) fileRef.current.value = ""; }}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-error flex items-center justify-center text-white"
            >
              <XIcon className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Doc preview */}
      {docFile && (
        <div className="px-4 pt-2">
          <div className="inline-flex items-center gap-2 bg-base-200 rounded-xl px-3 py-1.5 border border-base-300/50">
            <FileIcon className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs text-base-content/70 max-w-[160px] truncate">{docFile.name}</span>
            <button onClick={() => { setDocFile(null); if (docRef.current) docRef.current.value = ""; }} className="text-base-content/30 hover:text-error">
              <XIcon className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSend} className="flex items-end gap-2 p-3">
        <button type="button" onClick={() => setShowEmoji((v) => !v)}
          className={`btn-ghost-sm flex-shrink-0 ${showEmoji ? "text-primary bg-primary/10" : ""}`}>
          <SmileIcon className="w-5 h-5" />
        </button>

        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) handleSend(e); }}
          placeholder={`Message #${activeChannel?.name || "channel"}`}
          className="msg-input"
        />

        <input type="file" accept="image/*" ref={fileRef} onChange={handleImage} className="hidden" />
        <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.zip,.rar,.mp4,.mp3,.csv" ref={docRef} onChange={handleDoc} className="hidden" />

        <button type="button" onClick={() => fileRef.current?.click()}
          className={`btn-ghost-sm flex-shrink-0 ${imagePreview ? "text-primary" : ""}`}>
          <ImageIcon className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => docRef.current?.click()}
          className={`btn-ghost-sm flex-shrink-0 ${docFile ? "text-primary" : ""}`}>
          <FileIcon className="w-5 h-5" />
        </button>

        {(text.trim() || imagePreview || docFile) && (
          <button type="submit" className="btn-primary-grad !px-3 !py-2.5 flex-shrink-0">
            <SendIcon className="w-5 h-5" />
          </button>
        )}
      </form>

      {showEmoji && (
        <EmojiPicker
          onSelect={(e) => { setText((t) => t + e); inputRef.current?.focus(); }}
          onClose={() => setShowEmoji(false)}
        />
      )}
    </div>
  );
}
