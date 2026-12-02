import { jsonError, jsonOk, readJson, safe } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { applyRestore, validateBackup } from "@/lib/backup";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAX_BYTES = 160 * 1024 * 1024;

/**
 * Pemulihan data.
 * - ?dryRun=1 : hanya memvalidasi dan mengembalikan ringkasan (tidak mengubah data).
 * - Tanpa dryRun : wajib menyertakan { confirm: true }; mengganti seluruh entri & pengaturan dalam satu transaksi.
 */
export const POST = safe(async (req: Request) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;

  const dryRun = new URL(req.url).searchParams.get("dryRun") === "1";
  const body = (await readJson(req, MAX_BYTES)) as { backup?: unknown; confirm?: unknown } | null;
  if (!body || typeof body !== "object" || !("backup" in body)) {
    return jsonError(400, "Berkas backup tidak ditemukan pada permintaan.");
  }
  const { parsed, summary } = await validateBackup(body.backup);
  if (dryRun) return jsonOk({ dryRun: true, summary });

  if (body.confirm !== true) return jsonError(400, "Konfirmasi pemulihan diperlukan.");
  await applyRestore(parsed);
  return jsonOk({ restored: true, summary });
});
