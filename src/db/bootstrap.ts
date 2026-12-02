import { connectPool, normalizeDbError } from "./index";
import { INIT_SQL } from "./init";

const g = globalThis as typeof globalThis & { __epReady?: Promise<void> };

/**
 * Menjamin tabel, data awal, dan akun admin awal tersedia.
 * Idempotent & aman dipanggil berulang / paralel.
 */
export function ensureReady(): Promise<void> {
  if (!g.__epReady) {
    g.__epReady = run().catch((e) => {
      g.__epReady = undefined;
      throw normalizeDbError(e);
    });
  }
  return g.__epReady;
}

async function run(): Promise<void> {
  const client = await connectPool();
  try {
    await client.query("select pg_advisory_lock(727401)").catch(() => {});
    await client.query(INIT_SQL);
    // import dinamis agar tidak ada siklus impor saat modul dimuat
    const { runSeed } = await import("@/lib/seed");
    const { ensureAdminUser } = await import("@/lib/password");
    await runSeed();
    await ensureAdminUser();
  } finally {
    await client.query("select pg_advisory_unlock(727401)").catch(() => {});
    client.release();
  }
}
