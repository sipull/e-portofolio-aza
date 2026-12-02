import type { Settings } from "@/lib/types";

/**
 * Memilih gambar untuk sebuah bagian:
 * 1. Foto kustom yang diunggah pemilik (disimpan di pengaturan, URL /api/media/...).
 * 2. Ilustrasi bawaan sebagai cadangan.
 *
 * Foto kustom yang diunggah lewat panel admin otomatis menjadi publik
 * (disinkronkan oleh syncMediaAccess) sehingga dapat ditampilkan di halaman publik.
 */
export function pageImage(settings: Settings, key: string, fallback: string): string {
  const custom = settings[key];
  if (custom && custom.startsWith("/api/media/")) return custom;
  return fallback;
}

/** Alt text default bila gambar kustom dipakai (tanpa teks alternatif khusus). */
export function pageImageAlt(settings: Settings, key: string, fallback: string): string {
  const custom = settings[key];
  if (custom && custom.startsWith("/api/media/")) {
    const alt = settings[`${key}Alt`];
    if (alt) return alt;
  }
  return fallback;
}
