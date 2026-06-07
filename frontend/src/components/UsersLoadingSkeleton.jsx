function UsersLoadingSkeleton({ count = 4 }) {
  return (
    <div className="space-y-1.5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-xl">
          <div className="w-10 h-10 rounded-full skeleton-shimmer flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3 skeleton-shimmer rounded-full w-3/4" />
            <div className="h-2.5 skeleton-shimmer rounded-full w-1/2" />
          </div>
          <div className="w-8 h-2 skeleton-shimmer rounded-full flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}

export default UsersLoadingSkeleton;
