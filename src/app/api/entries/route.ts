import { jsonError, jsonOk, readJson, safe } from "@/lib/api";
import { getSession, requireAdmin } from "@/lib/auth";
import { createEntry, listEntries, listPublic, type EntryFilter } from "@/lib/data";
import { isContentType, PAGE_KEYS, type PageKey } from "@/lib/types";
import { validateEntry } from "@/lib/validate";

export const dynamic = "force-dynamic";

function parseFilter(sp: URLSearchParams): EntryFilter {
  const f: EntryFilter = {};
  const type = sp.get("type");
  if (type && isContentType(type)) f.type = type;
  const page = sp.get("page");
  if (page && (PAGE_KEYS as string[]).includes(page)) f.page = page as PageKey;
  const submenu = sp.get("submenu");
  if (submenu && /^[a-z_]{1,40}$/.test(submenu)) f.submenu = submenu;
  const cycle = Number(sp.get("cycle"));
  if (sp.get("cycle") && Number.isInteger(cycle) && cycle >= 1 && cycle <= 4) f.cycle = cycle;
  const productId = Number(sp.get("productId"));
  if (sp.get("productId") && Number.isInteger(productId) && productId > 0) f.productId = productId;
  const q = sp.get("q");
  if (q) f.q = q.slice(0, 100);
  return f;
}

/** GET: admin melihat semua entri; pengunjung hanya entri terbit + publik (disaring di server). */
export const GET = safe(async (req: Request) => {
  const sp = new URL(req.url).searchParams;
  const f = parseFilter(sp);
  const session = await getSession();
  if (session) {
    const status = sp.get("status");
    if (status === "published" || status === "draft") f.status = status;
    const access = sp.get("access");
    if (access === "public" || access === "private") f.access = access;
    return jsonOk({ entries: await listEntries(f), scope: "admin" });
  }
  return jsonOk({ entries: await listPublic(f, false), scope: "public" });
});

export const POST = safe(async (req: Request) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const body = await readJson(req);
  const v = validateEntry(body, { mode: "create" });
  if (!v.ok) return jsonError(400, v.error);
  const entry = await createEntry(v.value);
  return jsonOk({ entry }, 201);
});
