import { Pool, neon, neonConfig, type PoolClient } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

/**
 * Mengambil dan memvalidasi DATABASE_URL dari environment.
 */
export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL belum diatur. Salin .env.example menjadi .env lalu isi dengan Connection String dari Neon."
    );
  }
  return url;
}

/**
 * Mengubah objek error non-standar (seperti WebSocket ErrorEvent dari Neon) menjadi Error biasa
 * agar pesan error di terminal terbaca jelas dan tidak tampil sebagai `[object Object]`.
 */
export function normalizeDbError(err: unknown): Error {
  if (err instanceof Error) return err;
  if (typeof err === "object" && err !== null) {
    const obj = err as { error?: unknown; message?: unknown };
    if (obj.error instanceof Error) return obj.error;
    if (typeof obj.message === "string" && obj.message) {
      return new Error(obj.message, { cause: err });
    }
  }
  return new Error(String(err));
}

const globalForDb = globalThis as typeof globalThis & {
  __neonPool?: Pool;
  __neonPoolUrl?: string;
};

export function getPool(): Pool {
  const url = getDatabaseUrl();
  if (!globalForDb.__neonPool || globalForDb.__neonPoolUrl !== url) {
    globalForDb.__neonPool = new Pool({ connectionString: url });
    globalForDb.__neonPoolUrl = url;
  }
  return globalForDb.__neonPool;
}

export async function connectPool(): Promise<PoolClient> {
  try {
    return await getPool().connect();
  } catch (err) {
    throw normalizeDbError(err);
  }
}

/**
 * Neon HTTP client untuk kueri cepat stateless lewat HTTP fetch.
 */
export function getSql() {
  return neon(getDatabaseUrl());
}

export interface QueryResult<T> {
  rows: T[];
  rowCount: number | null;
}

/**
 * Menjalankan kueri SQL menggunakan connection pool Neon.
 */
export async function query<T = any>(text: string, params: any[] = []): Promise<T[]> {
  try {
    const res = await getPool().query(text, params);
    return res.rows as T[];
  } catch (err) {
    throw normalizeDbError(err);
  }
}

export interface TransactionClient {
  query: <R = any>(text: string, params?: any[]) => Promise<{ rows: R[]; rowCount: number | null }>;
}

/**
 * Menjalankan operasi dalam transaksi PostgreSQL.
 */
export async function transaction<T>(callback: (client: TransactionClient) => Promise<T>): Promise<T> {
  const client = await connectPool();
  try {
    await client.query("BEGIN");
    const wrappedClient: TransactionClient = {
      query: async <R = any>(text: string, params: any[] = []) => {
        const res = await client.query(text, params);
        return { rows: res.rows as R[], rowCount: res.rowCount };
      },
    };
    const result = await callback(wrappedClient);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw normalizeDbError(err);
  } finally {
    client.release();
  }
}
