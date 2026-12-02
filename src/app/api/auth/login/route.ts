import { query } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import type { AdminUserRow } from "@/db/schema";
import { clientIp, jsonError, jsonOk, readJson, safe } from "@/lib/api";
import { assertSameOrigin, createSession, loginBlocked, loginFailed, loginSucceeded } from "@/lib/auth";
import { DUMMY_HASH, verifyPassword } from "@/lib/password";

export const dynamic = "force-dynamic";

export const POST = safe(async (req: Request) => {
  const bad = assertSameOrigin(req);
  if (bad) return bad;
  await ensureReady();

  const ip = clientIp(req);
  const wait = loginBlocked(ip);
  if (wait > 0) return jsonError(429, `Terlalu banyak percobaan masuk. Coba lagi dalam ${wait} menit.`);

  const body = (await readJson(req, 10_000)) as { username?: unknown; password?: unknown } | null;
  const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!username || !password) return jsonError(400, "Nama pengguna dan kata sandi wajib diisi.");
  if (username.length > 60 || password.length > 200) return jsonError(400, "Input terlalu panjang.");

  const rows = await query<AdminUserRow>(
    "SELECT id, username, password_hash, must_change_password FROM admin_users WHERE lower(username) = $1 LIMIT 1",
    [username]
  );
  const user = rows[0];
  const valid = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !valid) {
    loginFailed(ip);
    return jsonError(401, "Nama pengguna atau kata sandi salah.");
  }

  loginSucceeded(ip);
  await createSession(req, user.id);
  return jsonOk({ username: user.username, mustChangePassword: user.must_change_password });
});
