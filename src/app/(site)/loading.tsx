export default function Loading() {
  return (
    <div className="mx-auto grid min-h-[50vh] max-w-6xl place-items-center px-5 py-24" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-brand">
        <svg className="h-10 w-10 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".2" strokeWidth="3" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="var(--sun)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <p className="font-display text-lg font-semibold">Memuat halaman…</p>
      </div>
    </div>
  );
}
