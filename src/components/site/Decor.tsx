/** Ornamen dekoratif SVG (aria-hidden). Dipakai di tepi bagian halaman, bukan di atas teks. */

export function Cloud({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 70" className={className} aria-hidden="true" fill="currentColor">
      <path d="M30 62a22 22 0 0 1 2-44 30 30 0 0 1 56-5 24 24 0 0 1 28 24 17 17 0 0 1-3 25z" />
    </svg>
  );
}

export function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 0c1 6.5 5.5 11 12 12-6.5 1-11 5.500-12 12-1-6.500-5.500-11-12-12C6.500 11 11 6.500 12 0z" />
    </svg>
  );
}

export function Butterfly({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden="true">
      <path d="M24 20C18 4 4 2 3 12c-1 9 9 12 21 8z" fill="var(--coral)" />
      <path d="M24 20C30 4 44 2 45 12c1 9-9 12-21 8z" fill="var(--sun)" />
      <path d="M24 22c-8 2-14 8-10 14 4 5 10-2 10-14z" fill="var(--aqua)" opacity=".85" />
      <path d="M24 22c8 2 14 8 10 14-4 5-10-2-10-14z" fill="var(--brand)" opacity=".8" />
      <rect x="22.800" y="12" width="2.400" height="20" rx="1.200" fill="var(--ink)" />
    </svg>
  );
}

export function Leaf({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M6 42C4 20 20 5 44 5c1 22-12 40-38 37z" fill="var(--leaf)" />
      <path d="M8 40C18 28 28 18 40 9" stroke="#fff" strokeOpacity=".55" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Flower({ className = "", petal = "var(--coral)" }: { className?: string; petal?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="24" cy="12" rx="7" ry="10" fill={petal} transform={`rotate(${r} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="6" fill="var(--sun)" />
    </svg>
  );
}

export function SunShape({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x="38" y="2" width="4" height="12" rx="2" fill="var(--sun)" transform={`rotate(${i * 30} 40 40)`} />
      ))}
      <circle cx="40" cy="40" r="17" fill="var(--sun)" />
      <circle cx="40" cy="40" r="17" fill="#fff" opacity=".25" />
    </svg>
  );
}

export function Wave({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={`block h-8 w-full md:h-14 ${className}`} aria-hidden="true" fill="currentColor">
      <path d="M0 42c120 34 240 34 360 6s240-46 360-26 240 58 360 42 240-50 360-22V80H0z" />
    </svg>
  );
}

export function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="35" cy="11" r="5" fill="var(--sun)" />
      <path d="M24 38c-5-3-11-3-18-1V15c7-2 13-2 18 1z" fill="var(--brand)" />
      <path d="M24 38c5-3 11-3 18-1V15c-7-2-13-2-18 1z" fill="var(--aqua)" />
      <path d="M24 16v22" stroke="#fff" strokeWidth="1.500" />
      <path d="M24 16c0-5 2-8 6-9-.3 4-2 7-6 9z" fill="var(--leaf)" />
      <path d="M24 17c0-4-2-6-6-7 0 3 2 6 6 7z" fill="var(--leaf)" opacity=".8" />
    </svg>
  );
}

/** Placeholder foto profil: siluet ilustratif netral (bukan foto orang lain). */
export function AvatarPlaceholder({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Placeholder foto profil">
      <defs>
        <linearGradient id="avbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--brand-100)" />
          <stop offset="1" stopColor="var(--aqua-100)" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#avbg)" />
      <circle cx="40" cy="42" r="14" fill="var(--sun)" opacity=".8" />
      <path d="M0 170c30-18 60-20 100-12s70 6 100-10v52H0z" fill="var(--leaf)" opacity=".55" />
      <circle cx="100" cy="84" r="34" fill="#fff" opacity=".95" />
      <path d="M36 200c0-38 28-62 64-62s64 24 64 62z" fill="#fff" opacity=".95" />
      <circle cx="100" cy="84" r="34" fill="none" stroke="var(--brand-200)" strokeWidth="3" />
    </svg>
  );
}
