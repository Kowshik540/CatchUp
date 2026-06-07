function MessagesLoadingSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-4 px-2">
      {[...Array(6)].map((_, i) => (
        <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
          <div className="space-y-1.5 max-w-xs">
            {i % 2 === 0 && (
              <div className="w-20 h-2.5 skeleton-shimmer rounded-full" />
            )}
            <div className={`h-10 rounded-2xl skeleton-shimmer ${i % 2 === 0 ? "w-48" : "w-36"}`} />
            <div className={`h-2 w-12 skeleton-shimmer rounded-full ${i % 2 === 0 ? "" : "ml-auto"}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default MessagesLoadingSkeleton;
