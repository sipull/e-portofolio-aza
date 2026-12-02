import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { query } from "@/db";
import type { AdminUserRow } from "@/db/schema";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

/** Format: scrypt$<salt hex>$<hash hex>. Kata sandi tidak pernah disimpan dalam teks biasa. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [alg, saltHex, hashHex] = stored.split("$");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Hash tiruan untuk menyamakan waktu respons saat nama pengguna tidak ditemukan. */
export const DUMMY_HASH =
  "scrypt$00000000000000000000000000000000$" + "00".repeat(64);

const FALLBACK_PASSWORD = "ganti-password-ini";
const MIN_PASSWORD_LENGTH = 8;

/** Username admin awal: selalu mengikuti environment, tidak pernah ditulis di kode. */
function configuredUsername(): string {
  const raw = (process.env.ADMIN_USERNAME ?? "").trim().toLowerCase();
  return (raw || "admin").slice(0, 60);
}

function configuredPassword(): { password: string; fromEnv: boolean } {
  const env = process.env.ADMIN_PASSWORD;
  if (env && env.length >= MIN_PASSWORD_LENGTH) return { password: env, fromEnv: true };
  return { password: FALLBACK_PASSWORD, fromEnv: false };
}

export async function ensureAdminUser(): Promise<void> {
  const username = configuredUsername();
  const { password, fromEnv } = configuredPassword();
  const existing = await query<AdminUserRow>("SELECT * FROM admin_users ORDER BY id ASC LIMIT 1");

  if (existing.length === 0) {
    await query(
      "INSERT INTO admin_users (username, password_hash, must_change_password) VALUES ($1, $2, $3)",
      [username, await hashPassword(password), !fromEnv]
    );
    return;
  }

  const user = existing[0];
  const needsUsername = user.username !== username;
  const needsReset = process.env.ADMIN_FORCE_RESET === "1" && fromEnv;

  if (needsUsername || needsReset) {
    const newUsername = needsUsername ? username : user.username;
    const newHash = needsReset ? await hashPassword(password) : user.password_hash;
    const newMustChange = needsReset ? false : user.must_change_password;
    await query(
      "UPDATE admin_users SET username = $1, password_hash = $2, must_change_password = $3, updated_at = now() WHERE id = $4",
      [newUsername, newHash, newMustChange, user.id]
    );
  }
}
