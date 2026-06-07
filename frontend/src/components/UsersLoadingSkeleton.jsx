export default function UsersLoadingSkeleton({ count = 5 }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <div className="w-12 h-12 rounded-full skeleton flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex justify-between items-center">
              <div className={`h-3.5 skeleton rounded-full ${i % 2 === 0 ? "w-32" : "w-28"}`} />
              <div className="h-2.5 skeleton rounded-full w-10" />
            </div>
            <div className={`h-3 skeleton rounded-full ${i % 3 === 0 ? "w-48" : "w-40"}`} />
          </div>
        </div>
      ))}
    </div>
  );
}
