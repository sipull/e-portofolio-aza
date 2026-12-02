import { config as loadEnv } from "dotenv";

/**
 * Memuat variabel lingkungan dari berkas lokal (.env.local lalu .env).
 * Nilai yang sudah ada di environment TIDAK ditimpa.
 * Import modul ini sebagai import PERTAMA pada skrip CLI agar DATABASE_URL tersedia
 * sebelum modul db diinisialisasi.
 */
loadEnv({ path: ".env.local", quiet: true });
loadEnv({ path: ".env", quiet: true });
