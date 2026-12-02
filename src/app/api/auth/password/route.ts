import { query } from "@/db";
import type { AdminUserRow } from "@/db/schema";
import { jsonError, jsonOk, readJson, safe } from "@/lib/api";
import { currentToken, destroyOtherSessions, requireAdmin } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export const dynamic = "force-dynamic";

export const POST = safe(async (req: Request) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;

  const body = (await readJson(req, 10_000)) as { current?: unknown; next?: unknown } | null;
  const current = typeof body?.current === "string" ? body.current : "";
  const next = typeof body?.next === "string" ? body.next : "";
  if (!current || !next) return jsonError(400, "Kata sandi saat ini dan kata sandi baru wajib diisi.");
  if (next.length < 10) return jsonError(400, "Kata sandi baru minimal 10 karakter.");
  if (next.length > 200) return jsonError(400, "Kata sandi baru terlalu panjang.");
  if (next === current) return jsonError(400, "Kata sandi baru harus berbeda dari yang lama.");
  if (next === "ganti-password-ini") return jsonError(400, "Kata sandi baru terlalu mudah ditebak.");

  const rows = await query<AdminUserRow>("SELECT * FROM admin_users WHERE id = $1 LIMIT 1", [auth.userId]);
  const user = rows[0];
  if (!user || !(await verifyPassword(current, user.password_hash))) {
    return jsonError(400, "Kata sandi saat ini tidak benar.");
  }
  await query(
    "UPDATE admin_users SET password_hash = $1, must_change_password = false, updated_at = now() WHERE id = $2",
    [await hashPassword(next), user.id]
  );
  await destroyOtherSessions(user.id, await currentToken());
  return jsonOk({ message: "Kata sandi berhasil diganti. Sesi lain telah diakhiri." });
});
