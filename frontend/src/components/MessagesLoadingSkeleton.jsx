/**
 * MessagesLoadingSkeleton — WhatsApp-style chat bubble shimmer
 */
export default function MessagesLoadingSkeleton() {
  const rows = [
    { side: "right", w: "w-48" },
    { side: "left", w: "w-56" },
    { side: "left", w: "w-32" },
    { side: "right", w: "w-40" },
    { side: "right", w: "w-64" },
    { side: "left", w: "w-44" },
    { side: "right", w: "w-36" },
    { side: "left", w: "w-52" },
  ];

  return (
    <div className="px-4 py-4 space-y-3">
      {rows.map(({ side, w }, i) => (
        <div key={i} className={`flex ${side === "right" ? "justify-end" : "justify-start"}`}>
          <div className="space-y-1 max-w-[70%]">
            {side === "left" && i === 1 && (
              <div className="flex gap-2 items-center mb-0.5">
                <div className="w-6 h-6 rounded-full skeleton flex-shrink-0" />
                <div className="h-2.5 skeleton rounded-full w-20" />
              </div>
            )}
            <div className={`h-10 ${w} skeleton rounded-[18px] ${side === "right" ? "rounded-tr-[4px]" : "rounded-tl-[4px]"}`} />
            <div className={`h-2 w-10 skeleton rounded-full ${side === "right" ? "ml-auto" : ""}`} />
          </div>
        </div>
      ))}
    </div>
  );
}
