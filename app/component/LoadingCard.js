export default function LoadingCard({ lines = 3 }) {
  return (
    <div className="card-premium p-4 skeleton-shimmer">
      <div className="h-4 w-28 bg-slate-300/70 dark:bg-slate-700/75 rounded mb-3" />
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="h-3 bg-slate-300/70 dark:bg-slate-700/75 rounded mb-2 last:mb-0"
        />
      ))}
    </div>
  );
}

