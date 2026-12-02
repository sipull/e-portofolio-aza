import {
  CONTENT_TYPES,
  HEX_RE,
  MEDIA_URL_RE,
  SETTING_ALT_FIELDS,
  SETTING_FIELDS,
  SUBMENUS,
  PAGE_KEYS,
  isContentType,
  pageForCycle,
  type ContentTypeKey,
  type EntryAccess,
  type EntryRecord,
  type EntryStatus,
  type FieldDef,
  type FileRef,
  type PageKey,
  type Settings,
  type TypeDef,
} from "@/lib/types";

export type Res<T> = { ok: true; value: T } | { ok: false; error: string };

export interface EntryWrite {
  type: ContentTypeKey;
  title: string;
  summary: string;
  page: PageKey;
  submenu: string | null;
  cycle: number | null;
  productId: number | null;
  status: EntryStatus;
  access: EntryAccess;
  sortOrder?: number;
  data: Record<string, unknown>;
  // hanya untuk mode restore
  id?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const clean = (v: unknown, max: number, multiline = false): string => {
  if (typeof v !== "string") return "";
  // eslint-disable-next-line no-control-regex
  const s = v.replace(/\r\n/g, "\n").replace(multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g : /[\u0000-\u001F]/g, "");
  return s.trim().slice(0, max);
};

export function toIntOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isInteger(n) ? n : null;
}

/** URL aman: berkas internal (/api/media/…) atau http(s). Mengembalikan null bila tidak valid. */
export function safeUrl(v: unknown): string | null {
  const s = clean(v, 1000);
  if (!s) return "";
  if (s.startsWith("/api/media/")) return MEDIA_URL_RE.test(s) ? s : null;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function sanitizeFileRef(v: unknown): FileRef | null {
  if (!isObj(v) || typeof v.url !== "string" || !MEDIA_URL_RE.test(v.url)) return null;
  const size = Number(v.size);
  const out: FileRef = {
    url: v.url,
    name: clean(v.name, 200) || "berkas",
    size: Number.isFinite(size) && size >= 0 ? Math.floor(size) : 0,
    mime: clean(v.mime, 100) || "application/octet-stream",
  };
  const alt = clean(v.alt, 300);
  if (alt) out.alt = alt;
  return out;
}

function sanitizeField(f: FieldDef, raw: unknown, errors: string[]): unknown {
  switch (f.kind) {
    case "text":
      return clean(raw, f.maxLength ?? 300);
    case "textarea":
      return clean(raw, f.maxLength ?? 5000, true);
    case "richtext":
      return clean(raw, f.maxLength ?? 40000, true);
    case "select": {
      const s = clean(raw, 100);
      if (!s) return f.default ?? "";
      return f.options?.some((o) => o.value === s) ? s : (f.default ?? "");
    }
    case "url": {
      const u = safeUrl(raw);
      if (u === null) {
        errors.push(`${f.label}: tautan tidak valid (harus diawali http:// atau https://).`);
        return "";
      }
      return u;
    }
    case "number": {
      if (raw === null || raw === undefined || raw === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    }
    case "image":
    case "file":
      if (raw === null || raw === undefined || raw === "") return null;
      return sanitizeFileRef(raw);
    case "files": {
      if (!Array.isArray(raw)) return [];
      return raw
        .slice(0, 30)
        .map(sanitizeFileRef)
        .filter((x): x is FileRef => x !== null);
    }
  }
}

export function sanitizeData(def: TypeDef, raw: unknown, errors: string[]): Record<string, unknown> {
  const src = isObj(raw) ? raw : {};
  const out: Record<string, unknown> = {};
  for (const f of def.fields) out[f.key] = sanitizeField(f, src[f.key], errors);
  return out;
}

function parseDate(v: unknown): Date | undefined {
  if (typeof v !== "string") return undefined;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

interface Ctx {
  mode: "create" | "update" | "restore";
  existing?: EntryRecord;
}

/** Validasi + normalisasi satu entri. Struktur field ditentukan oleh CONTENT_TYPES. */
export function validateEntry(raw: unknown, ctx: Ctx): Res<EntryWrite> {
  if (!isObj(raw)) return { ok: false, error: "Data entri tidak valid." };

  const typeIn = ctx.mode === "update" && ctx.existing ? ctx.existing.type : raw.type;
  if (!isContentType(typeIn)) return { ok: false, error: "Jenis konten tidak dikenal." };
  const def = CONTENT_TYPES[typeIn];

  // Pada update, nilai yang tidak dikirim dipertahankan dari data lama.
  const ex = ctx.mode === "update" ? ctx.existing : undefined;
  const pick = <K extends keyof EntryRecord>(k: K): unknown => (k in raw ? raw[k] : ex?.[k]);

  const title = clean(pick("title"), 200);
  if (!title) return { ok: false, error: "Judul wajib diisi." };

  const summary = def.summaryLabel ? clean(pick("summary"), 3000, true) : "";

  const statusIn = pick("status");
  const status: EntryStatus = statusIn === "draft" ? "draft" : "published";
  const accessIn = pick("access");
  const access: EntryAccess = accessIn === "private" ? "private" : "public";

  // ---- penempatan (halaman / submenu / siklus) ----
  let page: PageKey;
  let submenu: string | null;
  let cycle: number | null;
  const cycleIn = toIntOrNull(pick("cycle"));
  const submenuIn = clean(pick("submenu"), 40) || null;
  const pageIn = pick("page");

  if (def.cycle === "required") {
    if (cycleIn === null || cycleIn < 1 || cycleIn > 4) return { ok: false, error: "Siklus PPL wajib dipilih (1–4)." };
    cycle = cycleIn;
    page = def.group === "beranda" ? "beranda" : pageForCycle(cycle);
    submenu = def.fixedSubmenu;
  } else if (def.cycle === "optional") {
    if (typeof pageIn !== "string" || !(PAGE_KEYS as string[]).includes(pageIn) || !def.pages.includes(pageIn as PageKey)) {
      return { ok: false, error: "Halaman tujuan tidak valid." };
    }
    page = pageIn as PageKey;
    if (page === "uts") cycle = 1;
    else if (page === "uas") cycle = cycleIn !== null && cycleIn >= 2 && cycleIn <= 4 ? cycleIn : 2;
    else cycle = null;
    if (page === "beranda") submenu = "video";
    else submenu = submenuIn && SUBMENUS[page].some((s) => s.key === submenuIn) ? submenuIn : null;
  } else {
    page = def.pages[0];
    cycle = null;
    if (def.fixedSubmenu) submenu = def.fixedSubmenu;
    else {
      const valid = SUBMENUS[page].map((s) => s.key);
      submenu = submenuIn && valid.includes(submenuIn) ? submenuIn : valid[0];
    }
  }

  const productId = def.linksProduct ? toIntOrNull(pick("productId")) : null;
  const sortIn = toIntOrNull(pick("sortOrder"));

  const errors: string[] = [];
  const mergedData: Record<string, unknown> = { ...(ex?.data ?? {}), ...(isObj(raw.data) ? raw.data : {}) };
  const data = sanitizeData(def, mergedData, errors);
  if (errors.length) return { ok: false, error: errors[0] };
  if (JSON.stringify(data).length > 400_000) return { ok: false, error: "Isi entri terlalu besar." };

  const value: EntryWrite = {
    type: def.key,
    title,
    summary,
    page,
    submenu,
    cycle,
    productId,
    status,
    access,
    data,
  };
  if (sortIn !== null) value.sortOrder = sortIn;

  if (ctx.mode === "restore") {
    const id = toIntOrNull(raw.id);
    if (id === null || id < 1) return { ok: false, error: `Entri "${title}": ID tidak valid.` };
    value.id = id;
    value.createdAt = parseDate(raw.createdAt);
    value.updatedAt = parseDate(raw.updatedAt);
  }
  return { ok: true, value };
}

/** Validasi pengaturan situs. Kunci tak dikenal diabaikan. */
export function validateSettings(raw: unknown): Res<Partial<Settings>> {
  if (!isObj(raw)) return { ok: false, error: "Data pengaturan tidak valid." };
  const out: Partial<Settings> = {};
  for (const f of [...SETTING_FIELDS, ...SETTING_ALT_FIELDS]) {
    if (!(f.key in raw)) continue;
    const v = raw[f.key];
    if (typeof v !== "string") return { ok: false, error: `${f.label}: nilai harus berupa teks.` };
    switch (f.kind) {
      case "color":
        if (!HEX_RE.test(v)) return { ok: false, error: `${f.label}: warna harus berformat #RRGGBB.` };
        out[f.key] = v.toLowerCase();
        break;
      case "toggle":
        out[f.key] = v === "1" ? "1" : "0";
        break;
      case "url": {
        const u = safeUrl(v);
        if (u === null) return { ok: false, error: `${f.label}: tautan tidak valid.` };
        out[f.key] = u;
        break;
      }
      case "image":
        if (v && !MEDIA_URL_RE.test(v)) return { ok: false, error: `${f.label}: berkas tidak valid.` };
        out[f.key] = v;
        break;
      case "textarea":
        out[f.key] = clean(v, f.maxLength ?? 2000, true);
        break;
      default:
        out[f.key] = clean(v, f.maxLength ?? 300);
    }
  }
  return { ok: true, value: out };
}
