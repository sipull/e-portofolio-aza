import { jsonError, jsonOk, parseId, readJson, safe } from "@/lib/api";
import { getSession, requireAdmin } from "@/lib/auth";
import { deleteEntry, getEntry, getPublicEntry, updateEntry } from "@/lib/data";
import { validateEntry } from "@/lib/validate";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export const GET = safe(async (_req: Request, ctx: Ctx) => {
  const id = parseId((await ctx.params).id);
  const session = await getSession();
  // Pengunjung mendapat 404 yang sama untuk entri yang tidak ada, draf, maupun terbatas (tanpa kebocoran metadata).
  const entry = session ? await getEntry(id) : await getPublicEntry(id, false);
  if (!entry) return jsonError(404, "Entri tidak tersedia.");
  return jsonOk({ entry });
});

export const PATCH = safe(async (req: Request, ctx: Ctx) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const id = parseId((await ctx.params).id);
  const existing = await getEntry(id);
  if (!existing) return jsonError(404, "Entri tidak ditemukan.");
  const body = await readJson(req);
  const v = validateEntry(body, { mode: "update", existing });
  if (!v.ok) return jsonError(400, v.error);
  const entry = await updateEntry(id, v.value);
  return jsonOk({ entry });
});

export const DELETE = safe(async (req: Request, ctx: Ctx) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const id = parseId((await ctx.params).id);
  const entry = await deleteEntry(id);
  return jsonOk({ deleted: entry.id });
});
