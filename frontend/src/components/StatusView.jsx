import { useState, useEffect, useRef } from "react";
import { XIcon, PlusIcon, ChevronLeftIcon, ChevronRightIcon, TrashIcon, EyeIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";

const STATUS_DURATION = 5000; // ms per status

function StatusProgress({ count, current, progress }) {
  return (
    <div className="flex gap-1 px-3 pt-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-none"
            style={{ width: i < current ? "100%" : i === current ? `${progress}%` : "0%" }}
          />
        </div>
      ))}
    </div>
  );
}

function StatusViewer({ group, onClose, onNext }) {
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const { viewStatus } = useChatStore();
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const statuses = group.statuses;

  const startTimer = () => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const p = Math.min((elapsed / STATUS_DURATION) * 100, 100);
      setProgress(p);
      if (p >= 100) {
        goNext();
      }
    }, 50);
  };

  const stopTimer = () => {
    clearInterval(timerRef.current);
  };

  useEffect(() => {
    setProgress(0);
    stopTimer();
    startTimer();
    if (statuses[current]) viewStatus(statuses[current]._id);
    return stopTimer;
  }, [current]);

  const goNext = () => {
    stopTimer();
    if (current < statuses.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      onNext?.() || onClose();
    }
  };

  const goPrev = () => {
    stopTimer();
    if (current > 0) setCurrent((c) => c - 1);
  };

  const st = statuses[current];
  if (!st) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <div className="relative w-full max-w-sm h-screen flex flex-col">
        {/* Progress bars */}
        <StatusProgress count={statuses.length} current={current} progress={progress} />

        {/* Header */}
        <div className="flex items-center gap-3 px-3 py-2">
          <img src={group.user.profilePic || "/avatar.png"} className="w-8 h-8 rounded-full object-cover" alt="" />
          <div>
            <p className="text-white text-sm font-medium">{group.user.fullName}</p>
            <p className="text-white/60 text-xs">{new Date(st.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</p>
          </div>
          <button onClick={onClose} className="ml-auto text-white/70 hover:text-white">
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div
          className="flex-1 flex items-center justify-center relative"
          style={{ background: st.type === "text" ? st.backgroundColor : "black" }}
        >
          {st.type === "image" ? (
            <img src={st.content} alt="" className="max-h-full max-w-full object-contain" />
          ) : (
            <p className="text-white text-xl font-medium text-center px-8">{st.content}</p>
          )}
          {st.caption && (
            <p className="absolute bottom-4 left-4 right-4 text-white text-sm text-center bg-black/40 rounded-lg px-3 py-1.5">
              {st.caption}
            </p>
          )}

          {/* View count */}
          {st.viewedBy?.length > 0 && (
            <div className="absolute bottom-12 right-4 flex items-center gap-1 text-white/60 text-xs bg-black/40 rounded-full px-2 py-1">
              <EyeIcon className="w-3 h-3" />
              <span>{st.viewedBy.length}</span>
            </div>
          )}

          {/* Navigation tap zones */}
          <button onClick={goPrev} className="absolute left-0 top-0 bottom-0 w-1/3 opacity-0" aria-label="Previous" />
          <button onClick={goNext} className="absolute right-0 top-0 bottom-0 w-1/3 opacity-0" aria-label="Next" />
        </div>
      </div>
    </div>
  );
}

function AddStatusModal({ onClose }) {
  const { createStatus } = useChatStore();
  const [type, setType] = useState("text");
  const [content, setContent] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [caption, setCaption] = useState("");
  const [bg, setBg] = useState("#1e293b");
  const [isPosting, setIsPosting] = useState(false);

  const BG_COLORS = ["#1e293b","#dc2626","#2563eb","#16a34a","#9333ea","#ca8a04","#0891b2","#be185d"];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handlePost = async () => {
    setIsPosting(true);
    if (type === "text") {
      await createStatus({ type: "text", content, backgroundColor: bg, caption });
    } else {
      await createStatus({ type: "image", content: imagePreview, caption });
    }
    setIsPosting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-slate-200 font-semibold">Add Status</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200"><XIcon className="w-5 h-5" /></button>
        </div>

        {/* Type toggle */}
        <div className="flex gap-2">
          <button onClick={() => setType("text")} className={`flex-1 py-1.5 rounded-lg text-sm transition-colors ${type === "text" ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-700 text-slate-400"}`}>Text</button>
          <button onClick={() => setType("image")} className={`flex-1 py-1.5 rounded-lg text-sm transition-colors ${type === "image" ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-700 text-slate-400"}`}>Image</button>
        </div>

        {type === "text" ? (
          <>
            <div className="h-32 rounded-xl flex items-center justify-center" style={{ background: bg }}>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Type your status..."
                className="bg-transparent text-white text-center w-full resize-none focus:outline-none placeholder-white/40 text-lg"
                rows={3}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {BG_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setBg(c)}
                  className={`w-7 h-7 rounded-full transition-transform ${bg === c ? "scale-125 ring-2 ring-white" : ""}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            {imagePreview ? (
              <div className="relative h-40 rounded-xl overflow-hidden">
                <img src={imagePreview} alt="" className="w-full h-full object-cover" />
                <button onClick={() => setImagePreview(null)} className="absolute top-2 right-2 bg-black/50 rounded-full p-1">
                  <XIcon className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
            ) : (
              <label className="h-40 rounded-xl border-2 border-dashed border-slate-600 flex items-center justify-center cursor-pointer hover:border-cyan-500 transition-colors">
                <PlusIcon className="w-8 h-8 text-slate-500" />
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            )}
          </>
        )}

        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Add a caption..."
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />

        <button
          onClick={handlePost}
          disabled={isPosting || (type === "text" ? !content.trim() : !imagePreview)}
          className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-xl py-2.5 text-sm font-medium disabled:opacity-40 hover:from-cyan-600 hover:to-cyan-700 transition-all"
        >
          {isPosting ? "Posting..." : "Post Status"}
        </button>
      </div>
    </div>
  );
}

function StatusPage() {
  const { statuses, isStatusLoading, getStatuses, deleteStatus } = useChatStore();
  const { authUser } = useAuthStore();
  const [viewingGroup, setViewingGroup] = useState(null);
  const [viewingIndex, setViewingIndex] = useState(0);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => { getStatuses(); }, [getStatuses]);

  const myStatus = statuses.find((s) => s.user._id === authUser._id || s.user._id?.toString() === authUser._id);
  const othersStatuses = statuses.filter((s) => s.user._id !== authUser._id && s.user._id?.toString() !== authUser._id);

  if (isStatusLoading) return (
    <div className="flex justify-center py-8">
      <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-3">
      {/* My status */}
      <div className="space-y-1">
        <p className="text-[10px] text-slate-500 uppercase tracking-wide px-1">My Status</p>
        <button
          onClick={() => myStatus ? setViewingGroup(myStatus) || setViewingIndex(statuses.indexOf(myStatus)) : setShowAdd(true)}
          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-700/40 transition-colors"
        >
          <div className={`relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0 ${myStatus && myStatus.hasUnseen ? "ring-2 ring-cyan-500" : "ring-2 ring-slate-600"}`}>
            <img src={authUser.profilePic || "/avatar.png"} className="w-full h-full object-cover" alt="" />
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-cyan-500 rounded-full flex items-center justify-center border-2 border-slate-800">
              <PlusIcon className="w-2.5 h-2.5 text-white" />
            </div>
          </div>
          <div>
            <p className="text-slate-200 text-sm font-medium text-left">My status</p>
            <p className="text-slate-500 text-xs text-left">
              {myStatus ? `${myStatus.statuses.length} update${myStatus.statuses.length !== 1 ? "s" : ""}` : "Add status update"}
            </p>
          </div>
        </button>
      </div>

      {/* Others */}
      {othersStatuses.length > 0 && (
        <div className="space-y-1">
          <p className="text-[10px] text-slate-500 uppercase tracking-wide px-1">Recent Updates</p>
          {othersStatuses.map((group, idx) => (
            <button
              key={group.user._id}
              onClick={() => { setViewingGroup(group); setViewingIndex(idx); }}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-700/40 transition-colors"
            >
              <div className={`w-12 h-12 rounded-full overflow-hidden flex-shrink-0 ring-2 ${group.hasUnseen ? "ring-cyan-500" : "ring-slate-600"}`}>
                <img src={group.user.profilePic || "/avatar.png"} className="w-full h-full object-cover" alt="" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-slate-200 text-sm font-medium truncate">{group.user.fullName}</p>
                <p className="text-slate-500 text-xs">
                  {new Date(group.statuses[0].createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              {group.hasUnseen && <span className="w-2 h-2 bg-cyan-500 rounded-full flex-shrink-0" />}
            </button>
          ))}
        </div>
      )}

      {statuses.length === 0 && (
        <div className="text-center py-8 text-slate-500 text-sm">
          <p>No status updates</p>
          <p className="text-xs mt-1">Be the first to share</p>
        </div>
      )}

      {viewingGroup && (
        <StatusViewer
          group={viewingGroup}
          onClose={() => setViewingGroup(null)}
          onNext={() => {
            const nextIdx = viewingIndex + 1;
            const allGroups = myStatus ? [myStatus, ...othersStatuses] : othersStatuses;
            if (nextIdx < allGroups.length) {
              setViewingGroup(allGroups[nextIdx]);
              setViewingIndex(nextIdx);
            } else {
              setViewingGroup(null);
            }
          }}
        />
      )}

      {showAdd && <AddStatusModal onClose={() => { setShowAdd(false); getStatuses(); }} />}
    </div>
  );
}

export default StatusPage;
