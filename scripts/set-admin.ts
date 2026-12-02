/**
 * Utilitas CLI untuk mengatur akun admin dari terminal (server/kontainer).
 *
 * Keamanan:
 * - Kata sandi DIBACA dari environment (ADMIN_PASSWORD) atau dari input interaktif tanpa echo.
 *   Kata sandi TIDAK pernah ditulis ke source code, argumen baris perintah, log, atau output.
 * - Yang tersimpan di database hanya HASH scrypt (bukan password asli).
 * - Nama pengguna & hash diverifikasi ulang setelah penyimpanan.
 *
 * Pemakaian:
 *   ADMIN_USERNAME=fazara ADMIN_PASSWORD='...' npx tsx scripts/set-admin.ts
 *   # atau interaktif (tidak menampilkan karakter yang diketik):
 *   npx tsx scripts/set-admin.ts --username fazara
 */
import "@/lib/load-env";
import { query } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import type { AdminUserRow } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/password";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : undefined;
}

/** Membaca satu baris tanpa menampilkan karakter yang diketik (tidak ada echo). */
async function promptSecret(prompt: string): Promise<string> {
  if (!process.stdin.isTTY) throw new Error("Input interaktif tidak tersedia; gunakan ADMIN_PASSWORD.");
  process.stdout.write(prompt);
  return new Promise((resolve) => {
    let value = "";
    const onData = (c: Buffer) => {
      const s = c.toString("utf8");
      if (s === "\n" || s === "\r") {
        process.stdout.write("\n");
        process.stdin.off("data", onData);
        resolve(value);
        return;
      }
      if (s === "\u0003") {
        process.stdout.write("\n");
        process.stdin.off("data", onData);
        resolve("");
        return;
      }
      if (s === "\u007f" || s === "\b") {
        value = value.slice(0, -1);
        return;
      }
      if (!/[\x00-\u001F]/.test(s)) value += s;
    };
    process.stdin.on("data", onData);
  });
}

async function main() {
  const username = (arg("username") || process.env.ADMIN_USERNAME || "fazara").trim().toLowerCase().slice(0, 60);
  let password = process.env.ADMIN_PASSWORD ?? "";

  if (!password) {
    process.stdout.write(`Kata sandi untuk akun "${username}" (tidak akan ditampilkan): `);
    password = await promptSecret("");
  }
  if (password.length < 8) throw new Error("Kata sandi minimal 8 karakter.");

  await ensureReady();
  const hash = await hashPassword(password);
  if (!(await verifyPassword(password, hash))) throw new Error("Verifikasi hash gagal; data tidak diubah.");

  const existing = await query<AdminUserRow>("SELECT * FROM admin_users ORDER BY id ASC LIMIT 1");
  let id: number;
  if (existing.length === 0) {
    const rows = await query<{ id: number }>(
      "INSERT INTO admin_users (username, password_hash, must_change_password) VALUES ($1, $2, false) RETURNING id",
      [username, hash]
    );
    id = rows[0].id;
  } else {
    id = existing[0].id;
    await query(
      "UPDATE admin_users SET username = $1, password_hash = $2, must_change_password = false, updated_at = now() WHERE id = $3",
      [username, hash, id]
    );
  }

  // Verifikasi akhir: kredensial yang baru harus bisa diverifikasi oleh sistem login.
  const checkRows = await query<AdminUserRow>("SELECT * FROM admin_users WHERE id = $1", [id]);
  const check = checkRows[0];
  const valid = check?.username === username && (await verifyPassword(password, check.password_hash));
  // Bersihkan variabel agar tidak tertinggal di memori proses.
  password = "";
  console.log(valid ? `OK: akun admin "${username}" siap digunakan (id=${id}).` : "GAGAL: verifikasi akhir tidak berhasil.");
  if (!valid) process.exitCode = 1;
}

main().catch((e) => {
  console.error(`GAGAL: ${e instanceof Error ? e.message : "terjadi kesalahan"}`);
  process.exitCode = 1;
});
