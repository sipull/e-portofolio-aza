import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { query } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import { jsonError } from "@/lib/api";

export const SESSION_COOKIE = "ep_session";
const SESSION_DAYS = 7;

export interface AdminSession {
  userId: number;
  username: string;
  mustChangePassword: boolean;
}

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

/**
 * Deteksi HTTPS (langsung atau di balik proxy) → menentukan atribut Secure/SameSite cookie.
 */
export function isSecureRequest(req: Request): boolean {
  if (process.env.FORCE_SECURE_COOKIES === "1") return true;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0].trim().toLowerCase();
  if (proto) return proto === "https";
  const fwd = req.headers.get("forwarded");
  if (fwd) {
    const m = /proto=(https)/i.exec(fwd);
    if (m) return true;
  }
  try {
    if (new URL(req.url).protocol === "https:") return true;
  } catch {
    /* abaikan */
  }
  return false;
}

export function shouldMarkSecureCookie(req: Request): boolean {
  if (isSecureRequest(req)) return true;
  if (process.env.FORCE_SECURE_COOKIES === "1") return true;
  const cookie = req.headers.get("cookie") ?? "";
  return cookie.includes(`${SESSION_COOKIE}=`);
}

export function cookieOptions(req: Request, maxAgeSeconds: number) {
  const secure = shouldMarkSecureCookie(req);
  const override = process.env.COOKIE_SAMESITE?.toLowerCase();
  let sameSite: "lax" | "strict" | "none" = secure ? "none" : "lax";
  if (override === "lax" || override === "strict" || override === "none") sameSite = override;
  if (sameSite === "none" && !secure) sameSite = "lax";
  return {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
    maxAge: maxAgeSeconds,
    ...(sameSite === "none" ? { partitioned: true } : {}),
  } as const;
}

export async function createSession(req: Request, userId: number): Promise<void> {
  await ensureReady();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await query(
    "INSERT INTO admin_sessions (id, user_id, expires_at) VALUES ($1, $2, $3)",
    [hashToken(token), userId, expiresAt]
  );
  // bersihkan sesi kedaluwarsa
  await query("DELETE FROM admin_sessions WHERE expires_at < now()");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, cookieOptions(req, SESSION_DAYS * 86400));
}

export async function destroySession(req: Request): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await query("DELETE FROM admin_sessions WHERE id = $1", [hashToken(token)]);
  jar.set(SESSION_COOKIE, "", { ...cookieOptions(req, 0), maxAge: 0 });
}

export async function destroyOtherSessions(userId: number, keepToken?: string): Promise<void> {
  const keep = keepToken ? hashToken(keepToken) : null;
  if (keep) {
    await query("DELETE FROM admin_sessions WHERE user_id = $1 AND id <> $2", [userId, keep]);
  } else {
    await query("DELETE FROM admin_sessions WHERE user_id = $1", [userId]);
  }
}

export const getSession = cache(async (): Promise<AdminSession | null> => {
  await ensureReady();
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 200) return null;
  const rows = await query<{ userId: number; username: string; mustChangePassword: boolean }>(
    `SELECT u.id as "userId", u.username, u.must_change_password as "mustChangePassword"
     FROM admin_sessions s
     INNER JOIN admin_users u ON u.id = s.user_id
     WHERE s.id = $1 AND s.expires_at > now()
     LIMIT 1`,
    [hashToken(token)]
  );
  return rows[0] ?? null;
});

export async function currentToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** Untuk halaman server (RSC): arahkan ke /admin bila belum login. */
export async function requireAdminPage(): Promise<AdminSession> {
  const s = await getSession();
  if (!s) redirect("/admin");
  return s;
}

export async function isAdminViewer(): Promise<boolean> {
  try {
    return (await getSession()) !== null;
  } catch {
    return false;
  }
}

function sameOrigin(req: Request): boolean {
  const sfs = req.headers.get("sec-fetch-site");
  if (sfs === "same-origin") return true;
  const origin = req.headers.get("origin");
  if (origin) {
    const hosts = [req.headers.get("x-forwarded-host"), req.headers.get("host")].filter(Boolean);
    try {
      return hosts.includes(new URL(origin).host);
    } catch {
      return false;
    }
  }
  return !sfs || sfs === "none";
}

export function assertSameOrigin(req: Request): Response | null {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && !sameOrigin(req)) {
    return jsonError(403, "Permintaan lintas-situs ditolak.");
  }
  return null;
}

/** Untuk API admin: periksa asal permintaan (CSRF) + sesi. Mengembalikan Response bila ditolak. */
export async function requireAdmin(req: Request): Promise<AdminSession | Response> {
  const bad = assertSameOrigin(req);
  if (bad) return bad;
  const s = await getSession();
  if (!s) return jsonError(401, "Sesi berakhir atau belum masuk. Silakan login kembali.");
  return s;
}

/* Pembatas percobaan login (in-memory per proses) */
const g = globalThis as typeof globalThis & { __loginAttempts?: Map<string, { n: number; reset: number }> };
const attempts = (g.__loginAttempts ??= new Map());
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60_000;

export function loginBlocked(ip: string): number {
  const a = attempts.get(ip);
  if (!a) return 0;
  if (a.reset < Date.now()) {
    attempts.delete(ip);
    return 0;
  }
  return a.n >= MAX_ATTEMPTS ? Math.ceil((a.reset - Date.now()) / 60_000) : 0;
}
export function loginFailed(ip: string) {
  const a = attempts.get(ip);
  if (!a || a.reset < Date.now()) attempts.set(ip, { n: 1, reset: Date.now() + WINDOW_MS });
  else a.n += 1;
}
export function loginSucceeded(ip: string) {
  attempts.delete(ip);
}
