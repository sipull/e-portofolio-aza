"use client";

import Link from "next/link";

/** Batas galat: pesan ramah tanpa menampilkan stack trace atau detail server kepada pengunjung. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="font-display text-6xl font-bold text-sun">Oops</p>
      <h1 className="mt-2 text-3xl font-semibold text-brand">Terjadi kendala saat memuat halaman</h1>
      <p className="mt-3 text-ink-soft">
        Silakan coba lagi sebentar lagi. Jika masalah berlanjut, kemungkinan layanan database sedang tidak tersedia.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-sun">Coba lagi</button>
        <Link href="/" className="btn btn-outline">Ke Beranda</Link>
      </div>
    </main>
  );
}
