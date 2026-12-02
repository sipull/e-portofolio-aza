import { cache } from "react";
import { query, transaction, type TransactionClient } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import { HttpError } from "@/lib/errors";
import {
  CONTENT_TYPES,
  SETTING_DEFAULTS,
  SUBMENUS,
  entryCompleteness,
  type ContentTypeKey,
  type EntryAccess,
  type EntryRecord,
  type EntryStatus,
  type PageKey,
  type Settings,
} from "@/lib/types";
import type { EntryWrite } from "@/lib/validate";

/* ------------------------------------------------------------------ */
/* Pengaturan                                                          */
/* ------------------------------------------------------------------ */

async function loadSettings(): Promise<Settings> {
  try {
    if (!process.env.DATABASE_URL) return { ...SETTING_DEFAULTS };
    await ensureReady();
    const rows = await query<{ key: string; value: string }>("SELECT key, value FROM settings");
    const out: Settings = { ...SETTING_DEFAULTS };
    for (const r of rows) if (r.key in SETTING_DEFAULTS) out[r.key] = r.value;
    return out;
  } catch (e) {
    console.error("[settings] gagal memuat, memakai nilai bawaan:", e);
    return { ...SETTING_DEFAULTS };
  }
}
export const getSettings = cache(loadSettings);

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  await ensureReady();
  await transaction(async (tx) => {
    for (const [key, value] of Object.entries(patch)) {
      if (!(key in SETTING_DEFAULTS) || typeof value !== "string") continue;
      await tx.query(
        `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [key, value]
      );
    }
  });
  await syncMediaAccess();
  return loadSettings();
}

/* ------------------------------------------------------------------ */
/* Entri                                                               */
/* ------------------------------------------------------------------ */

function mapRow(r: any): EntryRecord {
  return {
    id: r.id,
    type: r.type as ContentTypeKey,
    title: r.title,
    summary: r.summary ?? "",
    page: r.page as PageKey,
    submenu: r.submenu ?? null,
    cycle: r.cycle ?? null,
    productId: r.product_id ?? r.productId ?? null,
    status: r.status === "draft" ? "draft" : "published",
    access: r.access === "private" ? "private" : "public",
    sortOrder: r.sort_order ?? r.sortOrder ?? 0,
    data: (typeof r.data === "string" ? JSON.parse(r.data) : r.data ?? {}) as Record<string, unknown>,
    createdAt: (r.created_at ? new Date(r.created_at) : new Date()).toISOString(),
    updatedAt: (r.updated_at ? new Date(r.updated_at) : new Date()).toISOString(),
  };
}

export interface EntryFilter {
  type?: ContentTypeKey;
  page?: PageKey;
  submenu?: string;
  cycle?: number;
  productId?: number;
  status?: EntryStatus;
  access?: EntryAccess;
  q?: string;
}

function buildWhere(f: EntryFilter, startIndex = 1): { conditions: string[]; params: any[] } {
  const conditions: string[] = [];
  const params: any[] = [];
  let idx = startIndex;

  if (f.type) {
    conditions.push(`type = $${idx++}`);
    params.push(f.type);
  }
  if (f.page) {
    conditions.push(`page = $${idx++}`);
    params.push(f.page);
  }
  if (f.submenu) {
    conditions.push(`submenu = $${idx++}`);
    params.push(f.submenu);
  }
  if (f.cycle !== undefined) {
    conditions.push(`cycle = $${idx++}`);
    params.push(f.cycle);
  }
  if (f.productId !== undefined) {
    conditions.push(`product_id = $${idx++}`);
    params.push(f.productId);
  }
  if (f.status) {
    conditions.push(`status = $${idx++}`);
    params.push(f.status);
  }
  if (f.access) {
    conditions.push(`access = $${idx++}`);
    params.push(f.access);
  }
  if (f.q) {
    const like = `%${f.q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    conditions.push(`(title ILIKE $${idx} OR summary ILIKE $${idx} OR data::text ILIKE $${idx})`);
    params.push(like);
    idx++;
  }
  return { conditions, params };
}

/** ADMIN: semua entri (termasuk draf & terbatas). Jangan dipakai untuk halaman publik. */
export async function listEntries(f: EntryFilter = {}): Promise<EntryRecord[]> {
  await ensureReady();
  const { conditions, params } = buildWhere(f);
  const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";
  const rows = await query(`SELECT * FROM entries ${where} ORDER BY sort_order ASC, id ASC`, params);
  return rows.map(mapRow);
}

/**
 * PUBLIK: hanya entri terbit. Entri terbatas disaring DI SERVER (SQL) kecuali pemanggil adalah admin.
 */
export async function listPublic(f: EntryFilter = {}, viewerIsAdmin = false): Promise<EntryRecord[]> {
  await ensureReady();
  const { conditions, params } = buildWhere(f);
  conditions.push("status = 'published'");
  if (!viewerIsAdmin) {
    conditions.push("access = 'public'");
  }
  const where = "WHERE " + conditions.join(" AND ");
  const rows = await query(`SELECT * FROM entries ${where} ORDER BY sort_order ASC, id ASC`, params);
  return rows.map(mapRow);
}

export async function getEntry(id: number): Promise<EntryRecord | null> {
  await ensureReady();
  const rows = await query("SELECT * FROM entries WHERE id = $1 LIMIT 1", [id]);
  return rows[0] ? mapRow(rows[0]) : null;
}

/** Entri tunggal untuk pengunjung: null bila draf/terbatas (kecuali admin). */
export async function getPublicEntry(id: number, viewerIsAdmin: boolean): Promise<EntryRecord | null> {
  const e = await getEntry(id);
  if (!e || e.status !== "published") return null;
  if (e.access !== "public" && !viewerIsAdmin) return null;
  return e;
}

export async function countsByType(): Promise<
  Record<string, { total: number; published: number; draft: number; private: number }>
> {
  await ensureReady();
  const rows = await query<{
    type: string;
    total: number;
    published: number;
    draft: number;
    priv: number;
  }>(
    `SELECT
      type,
      count(*)::int as total,
      count(*) filter (where status = 'published')::int as published,
      count(*) filter (where status = 'draft')::int as draft,
      count(*) filter (where access = 'private')::int as priv
     FROM entries
     GROUP BY type`
  );
  const out: Record<string, { total: number; published: number; draft: number; private: number }> = {};
  for (const r of rows) out[r.type] = { total: r.total, published: r.published, draft: r.draft, private: r.priv };
  return out;
}

async function selectedProductRow(client: TransactionClient, cycle: number): Promise<any | null> {
  const res = await client.query(
    `SELECT * FROM entries
     WHERE type = 'produk' AND cycle = $1 AND status = 'published' AND data->>'terpilih' = 'ya'
     ORDER BY sort_order ASC, id ASC
     LIMIT 1`,
    [cycle]
  );
  return res.rows[0] ?? null;
}

async function resolveProduct(client: TransactionClient, w: EntryWrite): Promise<number | null> {
  const def = CONTENT_TYPES[w.type];
  if (!def.linksProduct) return null;
  if (w.productId !== null) {
    const res = await client.query("SELECT * FROM entries WHERE id = $1 LIMIT 1", [w.productId]);
    const p = res.rows[0];
    if (!p || p.type !== "produk") throw new HttpError(400, "Produk terpilih yang dikaitkan tidak ditemukan.");
    if (w.cycle !== null && p.cycle !== w.cycle) {
      throw new HttpError(400, `Produk yang dikaitkan berasal dari Siklus ${p.cycle}, bukan Siklus ${w.cycle}.`);
    }
    return p.id;
  }
  if (def.cycle === "required" && w.cycle !== null) {
    return (await selectedProductRow(client, w.cycle))?.id ?? null;
  }
  return null;
}

/** Menjaga satu produk terpilih per siklus + mengaitkan entri yatim ke produk terpilih baru. */
async function afterProductSaved(client: TransactionClient, saved: any): Promise<void> {
  if (saved.type !== "produk" || saved.cycle === null) return;
  const data = typeof saved.data === "string" ? JSON.parse(saved.data) : saved.data;
  if (data?.terpilih !== "ya") return;
  await client.query(
    `UPDATE entries
     SET data = jsonb_set(data, '{terpilih}', '"tidak"'), updated_at = now()
     WHERE type = 'produk' AND cycle = $1 AND id <> $2 AND data->>'terpilih' = 'ya'`,
    [saved.cycle, saved.id]
  );
  await client.query(
    `UPDATE entries
     SET product_id = $1
     WHERE cycle = $2 AND product_id IS NULL AND type NOT IN ('produk', 'siklus', 'video')`,
    [saved.id, saved.cycle]
  );
}

export async function createEntry(w: EntryWrite): Promise<EntryRecord> {
  await ensureReady();
  const row = await transaction(async (tx) => {
    const productId = await resolveProduct(tx, w);
    let sortOrder = w.sortOrder;
    if (sortOrder === undefined) {
      const mRes = await tx.query<{ m: number }>("SELECT coalesce(max(sort_order), 0)::int as m FROM entries");
      sortOrder = (mRes.rows[0]?.m ?? 0) + 10;
    }
    const res = await tx.query(
      `INSERT INTO entries (type, title, summary, page, submenu, cycle, product_id, status, access, sort_order, data)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        w.type,
        w.title,
        w.summary,
        w.page,
        w.submenu,
        w.cycle,
        productId,
        w.status,
        w.access,
        sortOrder,
        JSON.stringify(w.data),
      ]
    );
    const r = res.rows[0];
    await afterProductSaved(tx, r);
    return r;
  });
  await syncMediaAccess();
  return mapRow(row);
}

export async function updateEntry(id: number, w: EntryWrite): Promise<EntryRecord> {
  await ensureReady();
  const row = await transaction(async (tx) => {
    const productId = await resolveProduct(tx, w);
    if (productId === id) throw new HttpError(400, "Entri tidak dapat dikaitkan dengan dirinya sendiri.");
    let res;
    if (w.sortOrder !== undefined) {
      res = await tx.query(
        `UPDATE entries
         SET title = $1, summary = $2, page = $3, submenu = $4, cycle = $5,
             product_id = $6, status = $7, access = $8, sort_order = $9, data = $10, updated_at = now()
         WHERE id = $11
         RETURNING *`,
        [w.title, w.summary, w.page, w.submenu, w.cycle, productId, w.status, w.access, w.sortOrder, JSON.stringify(w.data), id]
      );
    } else {
      res = await tx.query(
        `UPDATE entries
         SET title = $1, summary = $2, page = $3, submenu = $4, cycle = $5,
             product_id = $6, status = $7, access = $8, data = $9, updated_at = now()
         WHERE id = $10
         RETURNING *`,
        [w.title, w.summary, w.page, w.submenu, w.cycle, productId, w.status, w.access, JSON.stringify(w.data), id]
      );
    }
    const r = res.rows[0];
    if (!r) throw new HttpError(404, "Entri tidak ditemukan.");
    await afterProductSaved(tx, r);
    return r;
  });
  await syncMediaAccess();
  return mapRow(row);
}

export async function deleteEntry(id: number): Promise<EntryRecord> {
  await ensureReady();
  const rows = await query("DELETE FROM entries WHERE id = $1 RETURNING *", [id]);
  const r = rows[0];
  if (!r) throw new HttpError(404, "Entri tidak ditemukan.");
  await syncMediaAccess();
  return mapRow(r);
}

/** Urutan baru sesuai array `ids` (hanya untuk id yang dikirim). */
export async function reorderEntries(ids: number[]): Promise<void> {
  await ensureReady();
  await transaction(async (tx) => {
    for (const [i, id] of ids.entries()) {
      await tx.query("UPDATE entries SET sort_order = $1, updated_at = now() WHERE id = $2", [(i + 1) * 10, id]);
    }
  });
}

/* ------------------------------------------------------------------ */
/* Konten UTS / UAS per siklus                                         */
/* ------------------------------------------------------------------ */

export interface CycleBundle {
  cycle: number;
  product: EntryRecord | null;
  bySubmenu: Record<string, EntryRecord[]>;
}

/** Produk terpilih + seluruh konten yang dikaitkan padanya, dikelompokkan per submenu. */
export async function getCycleBundle(cycle: number, viewerIsAdmin: boolean): Promise<CycleBundle> {
  await ensureReady();
  const all = await listPublic({ cycle }, viewerIsAdmin);
  const product = all.find((e) => e.type === "produk" && e.data.terpilih === "ya") ?? null;
  const bySubmenu: Record<string, EntryRecord[]> = {};
  if (!product) return { cycle, product: null, bySubmenu };
  for (const e of all) {
    if (e.type === "produk" || e.type === "siklus") continue;
    const belongs = e.productId === product.id || (e.type === "video" && e.productId === null);
    if (!belongs) continue;
    const key = e.submenu ?? "media";
    (bySubmenu[key] ??= []).push(e);
  }
  return { cycle, product, bySubmenu };
}

export async function searchPublic(q: string, viewerIsAdmin: boolean): Promise<EntryRecord[]> {
  const term = q.trim().slice(0, 100);
  if (term.length < 2) return [];
  return (await listPublic({ q: term }, viewerIsAdmin)).slice(0, 60);
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export interface DashboardStats {
  total: number;
  published: number;
  draft: number;
  priv: number;
  complete: number;
  incomplete: number;
  byType: Record<string, { total: number; published: number; draft: number; private: number }>;
  recent: EntryRecord[];
  cycles: {
    cycle: number;
    product: EntryRecord | null;
    counts: Record<string, { total: number; published: number }>;
  }[];
  incompleteList: EntryRecord[];
}

export async function dashboardStats(): Promise<DashboardStats> {
  const all = await listEntries();
  const byType = await countsByType();
  const complete = all.filter((e) => entryCompleteness(e).complete).length;
  const cycles = [1, 2, 3, 4].map((cycle) => {
    const inCycle = all.filter((e) => e.cycle === cycle);
    const product =
      inCycle.find((e) => e.type === "produk" && e.data.terpilih === "ya" && e.status === "published") ??
      inCycle.find((e) => e.type === "produk" && e.data.terpilih === "ya") ??
      null;
    const page = cycle === 1 ? "uts" : "uas";
    const counts: Record<string, { total: number; published: number }> = {};
    for (const s of SUBMENUS[page]) {
      const list = inCycle.filter(
        (e) =>
          (e.submenu ?? "media") === s.key &&
          e.type !== "siklus" &&
          (e.type === "produk" ? e.id === product?.id : product ? e.productId === product.id || e.type === "video" : false),
      );
      counts[s.key] = { total: list.length, published: list.filter((e) => e.status === "published").length };
    }
    return { cycle, product, counts };
  });
  const recent = [...all].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);
  return {
    total: all.length,
    published: all.filter((e) => e.status === "published").length,
    draft: all.filter((e) => e.status === "draft").length,
    priv: all.filter((e) => e.access === "private").length,
    complete,
    incomplete: all.length - complete,
    byType,
    recent,
    cycles,
    incompleteList: all.filter((e) => !entryCompleteness(e).complete).slice(0, 8),
  };
}

/* ------------------------------------------------------------------ */
/* Sinkronisasi akses berkas                                           */
/* ------------------------------------------------------------------ */

const MEDIA_REF_RE = /\/api\/media\/([a-z0-9][a-z0-9._-]{0,160})/g;

/**
 * Berkas yang dirujuk entri TERBIT + PUBLIK (atau pengaturan situs) menjadi publik;
 * seluruh berkas lain menjadi privat dan hanya dapat diakses admin.
 */
export async function syncMediaAccess(): Promise<void> {
  await ensureReady();
  const rows = await query<{ status: string; access: string; data: Record<string, unknown> }>(
    "SELECT status, access, data FROM entries"
  );
  const setRows = await query<{ key: string; value: string }>("SELECT key, value FROM settings");
  const names = new Set<string>();
  const collect = (text: string) => {
    for (const m of text.matchAll(MEDIA_REF_RE)) names.add(m[1]);
  };
  for (const r of rows) if (r.status === "published" && r.access === "public") collect(JSON.stringify(r.data));
  for (const s of setRows) if (!s.key.startsWith("_")) collect(s.value);

  const list = [...names];
  if (list.length > 0) {
    await query("UPDATE media SET access = 'public' WHERE name = ANY($1::text[]) AND access <> 'public'", [list]);
    await query("UPDATE media SET access = 'private' WHERE NOT (name = ANY($1::text[])) AND access <> 'private'", [list]);
  } else {
    await query("UPDATE media SET access = 'private' WHERE access <> 'private'");
  }
}
