import { randomBytes } from "node:crypto";
import { query } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import { HttpError } from "@/lib/errors";
import { ALLOWED_UPLOADS, MEDIA_NAME_RE, formatBytes, type FileRef } from "@/lib/types";

export interface MediaMeta {
  id: number;
  name: string;
  originalName: string;
  mime: string;
  size: number;
  access: "public" | "private";
  createdAt: string;
}

function toMeta(r: {
  id: number;
  name: string;
  originalName: string;
  mime: string;
  size: number;
  access: string;
  createdAt: Date | string;
}): MediaMeta {
  return {
    id: r.id,
    name: r.name,
    originalName: r.originalName,
    mime: r.mime,
    size: r.size,
    access: r.access === "public" ? "public" : "private",
    createdAt: typeof r.createdAt === "string" ? r.createdAt : r.createdAt.toISOString(),
  };
}

/** Periksa tanda tangan berkas (magic bytes) agar ekstensi/mime dari klien tidak dipercaya begitu saja. */
export function checkMagic(ext: string, buf: Buffer): boolean {
  const startsWith = (...b: number[]) => b.every((x, i) => buf[i] === x);
  switch (ext) {
    case "pdf":
      return buf.subarray(0, 1024).includes(Buffer.from("%PDF-"));
    case "png":
      return startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "jpg":
    case "jpeg":
      return startsWith(0xff, 0xd8, 0xff);
    case "webp":
      return buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP";
    case "mp4":
      return buf.subarray(4, 8).toString("latin1") === "ftyp";
    case "docx":
    case "xlsx":
    case "pptx":
      return startsWith(0x50, 0x4b, 0x03, 0x04);
    default:
      return false;
  }
}

export function extOf(filename: string): string {
  const i = filename.lastIndexOf(".");
  return i < 0 ? "" : filename.slice(i + 1).toLowerCase();
}

export function sanitizeOriginalName(name: string): string {
  // eslint-disable-next-line no-control-regex
  const base = name.split(/[\\/]/).pop()!.replace(/[\u0000-\u001F<>:"|?*]/g, "").trim();
  return base.slice(0, 200) || "berkas";
}

function makeStoredName(original: string, ext: string): string {
  const base = original.slice(0, original.lastIndexOf(".") > 0 ? original.lastIndexOf(".") : original.length);
  const slug =
    base
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "berkas";
  return `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}-${slug}.${ext}`;
}

export async function saveUpload(file: File, alt?: string): Promise<FileRef> {
  await ensureReady();
  const original = sanitizeOriginalName(file.name || "berkas");
  const ext = extOf(original);
  const rule = ALLOWED_UPLOADS[ext];
  if (!rule) {
    throw new HttpError(400, "Jenis berkas tidak didukung. Gunakan PDF, DOCX, XLSX, PPTX, JPG, PNG, WEBP, atau MP4.");
  }
  if (file.size <= 0) throw new HttpError(400, "Berkas kosong.");
  if (file.size > rule.max) {
    throw new HttpError(413, `Ukuran berkas melebihi batas ${formatBytes(rule.max)} untuk jenis .${ext}.`);
  }
  const buf = Buffer.from(await file.arrayBuffer());
  if (!checkMagic(ext, buf)) {
    throw new HttpError(400, `Isi berkas tidak sesuai dengan ekstensi .${ext}. Berkas ditolak.`);
  }
  const name = makeStoredName(original, ext);
  await query(
    `INSERT INTO media (name, original_name, mime, size, access, content)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [name, original, rule.mime, buf.length, "private", buf]
  );
  const ref: FileRef = { url: `/api/media/${name}`, name: original, size: buf.length, mime: rule.mime };
  if (alt) ref.alt = alt.slice(0, 300);
  return ref;
}

export async function getMediaMeta(name: string): Promise<MediaMeta | null> {
  if (!MEDIA_NAME_RE.test(name)) return null;
  await ensureReady();
  const rows = await query<{
    id: number;
    name: string;
    originalName: string;
    mime: string;
    size: number;
    access: string;
    createdAt: Date;
  }>(
    `SELECT id, name, original_name as "originalName", mime, size, access, created_at as "createdAt"
     FROM media WHERE name = $1 LIMIT 1`,
    [name]
  );
  return rows[0] ? toMeta(rows[0]) : null;
}

/** Baca sebagian/seluruh isi berkas (start/end inklusif, 0-based). */
export async function readMediaBytes(name: string, start: number, end: number): Promise<Buffer | null> {
  const len = end - start + 1;
  const rows = await query<{ chunk: Buffer }>(
    "select substring(content from $2::int for $3::int) as chunk from media where name = $1",
    [name, start + 1, len],
  );
  return rows[0]?.chunk ?? null;
}

export async function listMedia(): Promise<(MediaMeta & { usedBy: { id: number; title: string }[] })[]> {
  await ensureReady();
  const rows = await query<{
    id: number;
    name: string;
    originalName: string;
    mime: string;
    size: number;
    access: string;
    createdAt: Date;
  }>(
    `SELECT id, name, original_name as "originalName", mime, size, access, created_at as "createdAt"
     FROM media ORDER BY created_at DESC`
  );
  const ents = await query<{ id: number; title: string; data: Record<string, unknown> }>(
    "SELECT id, title, data FROM entries"
  );
  const setRows = await query<{ value: string }>("SELECT value FROM settings");
  const hay = ents.map((e) => ({ id: e.id, title: e.title, text: JSON.stringify(e.data) }));
  const settingText = setRows.map((s) => s.value).join("\n");
  return rows.map((r) => {
    const m = toMeta(r);
    const usedBy = hay.filter((h) => h.text.includes(`/api/media/${m.name}"`)).map(({ id, title }) => ({ id, title }));
    if (settingText.includes(`/api/media/${m.name}`)) usedBy.push({ id: 0, title: "Pengaturan situs" });
    return { ...m, usedBy };
  });
}

export async function deleteMedia(name: string, force: boolean): Promise<void> {
  const list = (await listMedia()).find((m) => m.name === name);
  if (!list) throw new HttpError(404, "Berkas tidak ditemukan.");
  if (list.usedBy.length > 0 && !force) {
    throw new HttpError(409, `Berkas masih dipakai oleh: ${list.usedBy.map((u) => u.title).join(", ")}.`);
  }
  await query("DELETE FROM media WHERE name = $1", [name]);
}

export async function mediaStats(): Promise<{ count: number; bytes: number }> {
  await ensureReady();
  const rows = await query<{ count: number; bytes: number }>(
    "SELECT count(*)::int as count, coalesce(sum(size), 0)::bigint::float8 as bytes FROM media"
  );
  return { count: rows[0].count, bytes: Number(rows[0].bytes) };
}
