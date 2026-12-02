import { query, transaction } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import { syncMediaAccess } from "@/lib/data";
import { HttpError } from "@/lib/errors";
import { checkMagic, extOf, listMedia } from "@/lib/media";
import { ALLOWED_UPLOADS, MEDIA_NAME_RE, SETTING_DEFAULTS, formatBytes } from "@/lib/types";
import { validateEntry, validateSettings, type EntryWrite } from "@/lib/validate";

export const BACKUP_FORMAT = "eportofolio-fatimah-backup";
export const BACKUP_VERSION = 1;

export async function exportBackup(includeFiles: boolean) {
  await ensureReady();
  const setRows = await query<{ key: string; value: string }>("SELECT key, value FROM settings");
  const settingsObj: Record<string, string> = {};
  for (const r of setRows) if (!r.key.startsWith("_") && r.key in SETTING_DEFAULTS) settingsObj[r.key] = r.value;

  const entryRows = await query<any>("SELECT * FROM entries ORDER BY id ASC");
  const mediaRows = await query<any>(
    `SELECT id, name, original_name as "originalName", mime, size, access, content, created_at as "createdAt"
     FROM media ORDER BY id ASC`
  );

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    includesFiles: includeFiles,
    settings: settingsObj,
    entries: entryRows.map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      summary: r.summary,
      page: r.page,
      submenu: r.submenu,
      cycle: r.cycle,
      productId: r.product_id,
      status: r.status,
      access: r.access,
      sortOrder: r.sort_order,
      data: typeof r.data === "string" ? JSON.parse(r.data) : r.data,
      createdAt: (r.created_at ? new Date(r.created_at) : new Date()).toISOString(),
      updatedAt: (r.updated_at ? new Date(r.updated_at) : new Date()).toISOString(),
    })),
    media: mediaRows.map((m) => ({
      name: m.name,
      originalName: m.originalName,
      mime: m.mime,
      size: m.size,
      access: m.access,
      createdAt: (m.createdAt ? new Date(m.createdAt) : new Date()).toISOString(),
      ...(includeFiles ? { contentBase64: Buffer.from(m.content).toString("base64") } : {}),
    })),
  };
}

interface ParsedMedia {
  name: string;
  originalName: string;
  mime: string;
  content?: Buffer;
  size: number;
  createdAt?: Date;
}

export interface ParsedBackup {
  settings: Partial<Record<string, string>>;
  entries: EntryWrite[];
  media: ParsedMedia[];
  includesFiles: boolean;
}

export interface BackupSummary {
  exportedAt: string | null;
  entries: number;
  media: number;
  includesFiles: boolean;
  settings: number;
  warnings: string[];
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Validasi menyeluruh sebelum pemulihan. Melempar HttpError(400) berisi pesan yang jelas. */
export async function validateBackup(raw: unknown): Promise<{ parsed: ParsedBackup; summary: BackupSummary }> {
  if (!isObj(raw)) throw new HttpError(400, "Berkas backup tidak valid: isi bukan objek JSON.");
  if (raw.format !== BACKUP_FORMAT) throw new HttpError(400, "Berkas bukan backup E-Portofolio ini (format tidak dikenali).");
  if (raw.version !== BACKUP_VERSION) throw new HttpError(400, `Versi backup ${String(raw.version)} tidak didukung.`);
  if (!Array.isArray(raw.entries) || !Array.isArray(raw.media) || !isObj(raw.settings)) {
    throw new HttpError(400, "Struktur backup tidak lengkap (entries, media, atau settings tidak ada).");
  }
  if (raw.entries.length > 5000) throw new HttpError(400, "Jumlah entri pada backup melebihi batas (5000).");

  const problems: string[] = [];
  const sv = validateSettings(raw.settings);
  if (!sv.ok) problems.push(sv.error);

  const writes: EntryWrite[] = [];
  const ids = new Set<number>();
  raw.entries.forEach((e, i) => {
    const r = validateEntry(e, { mode: "restore" });
    if (!r.ok) {
      problems.push(`Entri #${i + 1}: ${r.error}`);
      return;
    }
    if (ids.has(r.value.id!)) problems.push(`Entri #${i + 1}: ID ${r.value.id} ganda.`);
    ids.add(r.value.id!);
    writes.push(r.value);
  });

  const includesFiles = raw.includesFiles === true;
  const mediaList: ParsedMedia[] = [];
  const names = new Set<string>();
  raw.media.forEach((m, i) => {
    if (!isObj(m) || typeof m.name !== "string" || !MEDIA_NAME_RE.test(m.name)) {
      problems.push(`Berkas #${i + 1}: nama tidak valid.`);
      return;
    }
    if (names.has(m.name)) {
      problems.push(`Berkas ${m.name}: nama ganda.`);
      return;
    }
    names.add(m.name);
    const ext = extOf(m.name);
    const rule = ALLOWED_UPLOADS[ext];
    if (!rule) {
      problems.push(`Berkas ${m.name}: jenis tidak didukung.`);
      return;
    }
    const item: ParsedMedia = {
      name: m.name,
      originalName: typeof m.originalName === "string" && m.originalName ? m.originalName.slice(0, 200) : m.name,
      mime: rule.mime,
      size: 0,
    };
    if (typeof m.createdAt === "string" && !Number.isNaN(new Date(m.createdAt).getTime())) item.createdAt = new Date(m.createdAt);
    if (includesFiles) {
      if (typeof m.contentBase64 !== "string") {
        problems.push(`Berkas ${m.name}: isi berkas tidak ada.`);
        return;
      }
      const buf = Buffer.from(m.contentBase64, "base64");
      if (buf.length === 0 || buf.length > rule.max) {
        problems.push(`Berkas ${m.name}: ukuran tidak valid (${formatBytes(buf.length)}).`);
        return;
      }
      if (!checkMagic(ext, buf)) {
        problems.push(`Berkas ${m.name}: isi tidak sesuai ekstensi.`);
        return;
      }
      item.content = buf;
      item.size = buf.length;
    }
    mediaList.push(item);
  });

  if (problems.length > 0) {
    const shown = problems.slice(0, 6).join(" • ");
    throw new HttpError(400, `Validasi backup gagal (${problems.length} masalah): ${shown}${problems.length > 6 ? " …" : ""}`);
  }

  // Peringatan: berkas yang dirujuk tetapi tidak tersedia
  const warnings: string[] = [];
  const available = new Set<string>(includesFiles ? mediaList.map((m) => m.name) : (await listMedia()).map((m) => m.name));
  const referenced = new Set<string>();
  const hay = JSON.stringify([writes.map((w) => w.data), sv.ok ? sv.value : {}]);
  for (const m of hay.matchAll(/\/api\/media\/([a-z0-9][a-z0-9._-]{0,160})/g)) referenced.add(m[1]);
  const missing = [...referenced].filter((n) => !available.has(n));
  if (missing.length > 0) {
    warnings.push(`${missing.length} berkas dirujuk oleh konten tetapi tidak tersedia${includesFiles ? " pada backup" : " di server"}.`);
  }
  if (!includesFiles) warnings.push("Backup ini tidak menyertakan isi berkas. Berkas yang sudah ada di server dipertahankan.");

  return {
    parsed: { settings: sv.ok ? sv.value : {}, entries: writes, media: mediaList, includesFiles },
    summary: {
      exportedAt: typeof raw.exportedAt === "string" ? raw.exportedAt : null,
      entries: writes.length,
      media: mediaList.length,
      includesFiles,
      settings: Object.keys(sv.ok ? sv.value : {}).length,
      warnings,
    },
  };
}

/** Mengganti seluruh entri & pengaturan (dan berkas bila backup menyertakannya) dalam satu transaksi. */
export async function applyRestore(p: ParsedBackup): Promise<void> {
  await ensureReady();
  await transaction(async (tx) => {
    await tx.query("DELETE FROM entries");
    // Entri disisipkan tanpa tautan produk, lalu tautan dipulihkan setelah semua id ada.
    for (const w of p.entries) {
      await tx.query(
        `INSERT INTO entries (id, type, title, summary, page, submenu, cycle, product_id, status, access, sort_order, data, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          w.id!,
          w.type,
          w.title,
          w.summary,
          w.page,
          w.submenu,
          w.cycle,
          null,
          w.status,
          w.access,
          w.sortOrder ?? 0,
          JSON.stringify(w.data),
          w.createdAt ?? new Date(),
          w.updatedAt ?? new Date(),
        ]
      );
    }
    const idSet = new Set(p.entries.map((w) => w.id!));
    for (const w of p.entries) {
      if (w.productId !== null && idSet.has(w.productId) && w.productId !== w.id) {
        await tx.query("UPDATE entries SET product_id = $1 WHERE id = $2", [w.productId, w.id!]);
      }
    }
    await tx.query(
      "SELECT setval(pg_get_serial_sequence('entries','id'), coalesce((SELECT max(id) FROM entries), 0) + 1, false)"
    );

    // pengaturan: kunci publik diganti, penanda internal (_*) dipertahankan
    await tx.query("DELETE FROM settings WHERE key NOT LIKE '\\_%'");
    for (const [key, value] of Object.entries({ ...SETTING_DEFAULTS, ...p.settings })) {
      await tx.query(
        `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [key, value ?? ""]
      );
    }

    if (p.includesFiles) {
      await tx.query("DELETE FROM media");
      for (const m of p.media) {
        await tx.query(
          `INSERT INTO media (name, original_name, mime, size, access, content, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            m.name,
            m.originalName,
            m.mime,
            m.size,
            "private",
            m.content!,
            m.createdAt ?? new Date(),
          ]
        );
      }
    }
  });
  await syncMediaAccess();
}
