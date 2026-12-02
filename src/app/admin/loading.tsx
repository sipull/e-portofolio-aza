export default function AdminLoading() {
  return (
    <div className="space-y-4" role="status" aria-live="polite" aria-label="Memuat">
      <div className="h-9 w-56 animate-pulse rounded-xl bg-brand-100" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-3xl bg-white" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-3xl bg-white" />
    </div>
  );
}
