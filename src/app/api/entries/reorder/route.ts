import { jsonError, jsonOk, readJson, safe } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { reorderEntries } from "@/lib/data";

export const dynamic = "force-dynamic";

export const POST = safe(async (req: Request) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const body = (await readJson(req, 100_000)) as { ids?: unknown } | null;
  const ids = body?.ids;
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > 1000 ||
    !ids.every((n) => Number.isInteger(n) && n > 0) ||
    new Set(ids).size !== ids.length
  ) {
    return jsonError(400, "Daftar urutan tidak valid.");
  }
  await reorderEntries(ids as number[]);
  return jsonOk();
});
