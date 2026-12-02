/**
 * SUMBER KEBENARAN TUNGGAL untuk struktur konten.
 * Dipakai oleh: form admin, validasi API, renderer halaman publik, seed, dashboard, dan backup.
 * Menambah field = cukup mengubah definisi di file ini.
 */

export type IconName =
  | "home" | "user" | "book" | "file" | "image" | "clipboard" | "bulb" | "idcard" | "cap"
  | "heart" | "star" | "play" | "download" | "external" | "menu" | "close" | "chevron"
  | "arrow" | "search" | "lock" | "check" | "plus" | "trash" | "edit" | "sliders"
  | "archive" | "upload" | "eye" | "logout" | "sprout" | "ruler" | "link" | "school"
  | "sun" | "compass" | "flag" | "pencil" | "message" | "folder" | "chart" | "up"
  | "down" | "clock" | "mail" | "phone" | "video" | "alert" | "info" | "layers";

/* ------------------------------------------------------------------ */
/* Halaman & submenu                                                   */
/* ------------------------------------------------------------------ */

export type PageKey = "beranda" | "profil" | "uts" | "uas" | "penutup";

export const PAGE_KEYS: PageKey[] = ["beranda", "profil", "uts", "uas", "penutup"];

export const PAGES: Record<PageKey, { label: string; href: string }> = {
  beranda: { label: "Beranda", href: "/" },
  profil: { label: "Profil Diri", href: "/profil" },
  uts: { label: "UTS", href: "/uts" },
  uas: { label: "UAS", href: "/uas" },
  penutup: { label: "Penutup", href: "/penutup" },
};

export const MAIN_NAV = PAGE_KEYS.map((k) => ({ key: k, ...PAGES[k] }));

export interface SubmenuDef {
  key: string;
  label: string;
  short: string;
  icon: IconName;
}

const ASSESS_SUBMENUS: SubmenuDef[] = [
  { key: "identitas", label: "Identitas Produk Terpilih", short: "Identitas Produk", icon: "idcard" },
  { key: "rancangan", label: "Dokumen Rancangan Pembelajaran Lengkap", short: "Rancangan", icon: "file" },
  { key: "materi", label: "Materi Pembelajaran", short: "Materi", icon: "book" },
  { key: "media", label: "Media Pembelajaran", short: "Media", icon: "image" },
  { key: "asesmen", label: "Instrumen Asesmen", short: "Asesmen", icon: "clipboard" },
  { key: "refleksi", label: "Refleksi Praktik Mengajar", short: "Refleksi", icon: "bulb" },
];

export const SUBMENUS: Record<PageKey, SubmenuDef[]> = {
  beranda: [
    { key: "siklus", label: "Siklus PPL", short: "Siklus", icon: "compass" },
    { key: "perjalanan", label: "Perjalanan Belajar", short: "Perjalanan", icon: "flag" },
    { key: "video", label: "Video", short: "Video", icon: "video" },
  ],
  profil: [
    { key: "identitas", label: "Identitas Singkat", short: "Identitas", icon: "idcard" },
    { key: "pendidikan", label: "Riwayat Pendidikan", short: "Pendidikan", icon: "cap" },
    { key: "pengalaman", label: "Pengalaman", short: "Pengalaman", icon: "layers" },
    { key: "pelatihan", label: "Pelatihan", short: "Pelatihan", icon: "clipboard" },
    { key: "kompetensi", label: "Kompetensi", short: "Kompetensi", icon: "star" },
    { key: "visi", label: "Visi Menjadi Guru", short: "Visi", icon: "compass" },
    { key: "filosofi", label: "Filosofi Mengajar", short: "Filosofi", icon: "bulb" },
    { key: "nilai", label: "Nilai dan Prinsip Pendidikan", short: "Nilai", icon: "heart" },
    { key: "motivasi", label: "Motivasi Mengikuti PPG", short: "Motivasi", icon: "sprout" },
  ],
  uts: ASSESS_SUBMENUS,
  uas: ASSESS_SUBMENUS.map((s) =>
    s.key === "refleksi"
      ? { ...s, label: "Refleksi dan Pengembangan Kompetensi", short: "Refleksi & Kompetensi" }
      : s,
  ),
  penutup: [
    { key: "harapan", label: "Harapan dan Doa", short: "Harapan", icon: "sun" },
    { key: "terimakasih", label: "Ucapan Terima Kasih", short: "Terima Kasih", icon: "heart" },
    { key: "refleksi", label: "Refleksi Perjalanan", short: "Refleksi", icon: "bulb" },
    { key: "komitmen", label: "Komitmen Pengembangan Diri", short: "Komitmen", icon: "sprout" },
    { key: "pesan", label: "Pesan Akhir untuk Pembaca", short: "Pesan Akhir", icon: "message" },
  ],
};

export function submenuLabel(page: PageKey, key: string | null | undefined): string {
  if (!key) return "—";
  return SUBMENUS[page]?.find((s) => s.key === key)?.label ?? key;
}

/** Siklus PPL: siklus 1 → UTS, siklus 2–4 → UAS */
export const CYCLE_PAGES: Record<"uts" | "uas", number[]> = { uts: [1], uas: [2, 3, 4] };
export const ALL_CYCLES = [1, 2, 3, 4];
export function pageForCycle(cycle: number): "uts" | "uas" {
  return cycle === 1 ? "uts" : "uas";
}
export function hrefForCycle(cycle: number, menu?: string): string {
  const page = pageForCycle(cycle);
  const q = new URLSearchParams();
  if (menu) q.set("menu", menu);
  if (page === "uas") q.set("siklus", String(cycle));
  const s = q.toString();
  return `${PAGES[page].href}${s ? `?${s}` : ""}`;
}

/* ------------------------------------------------------------------ */
/* Berkas                                                              */
/* ------------------------------------------------------------------ */

export interface FileRef {
  /** selalu berbentuk /api/media/<nama-aman> */
  url: string;
  name: string;
  size: number;
  mime: string;
  alt?: string;
}

export const MEDIA_URL_RE = /^\/api\/media\/[a-z0-9][a-z0-9._-]{0,160}$/;
export const MEDIA_NAME_RE = /^[a-z0-9][a-z0-9._-]{0,160}$/;

export interface UploadKind {
  mime: string;
  group: "image" | "doc" | "video";
  max: number;
}
export const MB = 1024 * 1024;
/** ekstensi (huruf kecil) → aturan. Divalidasi ulang di server dengan magic bytes. */
export const ALLOWED_UPLOADS: Record<string, UploadKind> = {
  pdf: { mime: "application/pdf", group: "doc", max: 25 * MB },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", group: "doc", max: 25 * MB },
  xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", group: "doc", max: 25 * MB },
  pptx: { mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", group: "doc", max: 40 * MB },
  jpg: { mime: "image/jpeg", group: "image", max: 10 * MB },
  jpeg: { mime: "image/jpeg", group: "image", max: 10 * MB },
  png: { mime: "image/png", group: "image", max: 10 * MB },
  webp: { mime: "image/webp", group: "image", max: 10 * MB },
  mp4: { mime: "video/mp4", group: "video", max: 60 * MB },
};

export const ACCEPT_BY_KIND: Record<"image" | "doc" | "video" | "any", string> = {
  image: ".jpg,.jpeg,.png,.webp",
  doc: ".pdf,.docx,.xlsx,.pptx",
  video: ".mp4",
  any: Object.keys(ALLOWED_UPLOADS).map((e) => `.${e}`).join(","),
};

/* ------------------------------------------------------------------ */
/* Tipe konten                                                         */
/* ------------------------------------------------------------------ */

export type ContentTypeKey =
  | "produk" | "rancangan" | "materi" | "media_ajar" | "asesmen" | "refleksi"
  | "profil" | "penutup" | "siklus" | "perjalanan" | "video";

export type FieldKind =
  | "text" | "textarea" | "richtext" | "select" | "url" | "number" | "image" | "file" | "files";

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  /** inti isi: dipakai untuk menghitung status "lengkap" (tidak memblokir penyimpanan) */
  required?: boolean;
  placeholder?: string;
  help?: string;
  maxLength?: number;
  options?: { value: string; label: string }[];
  default?: string;
  /** jenis berkas yang boleh diunggah pada field file/files/image */
  accept?: "image" | "doc" | "video" | "any";
}

export interface TypeDef {
  key: ContentTypeKey;
  label: string;
  plural: string;
  description: string;
  icon: IconName;
  group: "karya" | "profil" | "penutup" | "beranda" | "video";
  /** halaman yang diizinkan */
  pages: PageKey[];
  /** submenu tetap (khusus jenis produk UTS/UAS); null = bebas dipilih */
  fixedSubmenu: string | null;
  /** apakah entri terikat siklus PPL & produk terpilih */
  cycle: "required" | "optional" | "none";
  linksProduct: boolean;
  titleLabel: string;
  titlePlaceholder?: string;
  /** label deskripsi/ringkasan (kolom summary); null = tidak dipakai */
  summaryLabel: string | null;
  fields: FieldDef[];
  /** aturan kelengkapan khusus (opsional) */
  isComplete?: (e: { title: string; summary: string; data: Record<string, unknown> }) => boolean;
}

const lampiran: FieldDef = {
  key: "lampiran",
  label: "Lampiran / berkas pendukung",
  kind: "files",
  accept: "any",
  help: "PDF, DOCX, XLSX, PPTX, gambar, atau MP4.",
};

export const FASE_OPTIONS = [
  { value: "", label: "Belum dipilih" },
  { value: "Fase A", label: "Fase A (kelas 1–2)" },
  { value: "Fase B", label: "Fase B (kelas 3–4)" },
  { value: "Fase C", label: "Fase C (kelas 5–6)" },
];

export const ASESMEN_JENIS = [
  { value: "", label: "Belum dipilih" },
  { value: "Diagnostik", label: "Asesmen diagnostik" },
  { value: "Formatif", label: "Asesmen formatif" },
  { value: "Sumatif", label: "Asesmen sumatif" },
  { value: "Sikap", label: "Penilaian sikap / karakter" },
  { value: "Keterampilan", label: "Penilaian keterampilan / kinerja" },
  { value: "Lainnya", label: "Lainnya" },
];

export const CONTENT_TYPES: Record<ContentTypeKey, TypeDef> = {
  produk: {
    key: "produk",
    label: "Identitas Produk",
    plural: "Identitas Produk",
    description: "Identitas produk pembelajaran (kelas, fase, mata pelajaran, topik, model, tujuan). Satu produk ditandai 'terpilih' pada tiap siklus.",
    icon: "idcard",
    group: "karya",
    pages: ["uts", "uas"],
    fixedSubmenu: "identitas",
    cycle: "required",
    linksProduct: false,
    titleLabel: "Judul produk pembelajaran",
    summaryLabel: "Deskripsi singkat produk",
    fields: [
      {
        key: "terpilih",
        label: "Status produk",
        kind: "select",
        default: "ya",
        options: [
          { value: "ya", label: "Produk terpilih (tampil di UTS/UAS)" },
          { value: "tidak", label: "Kandidat saja (tidak ditampilkan)" },
        ],
        help: "Hanya satu produk terpilih untuk setiap siklus. Memilih 'terpilih' menurunkan produk terpilih lain pada siklus yang sama. Materi, media, asesmen, dan refleksi tetap terkait ke produk tempat konten itu dibuat — untuk mengganti produk, ubah field 'Dikaitkan dengan produk terpilih' pada konten tersebut.",
      },
      { key: "kelas", label: "Kelas", kind: "text", required: true, placeholder: "mis. Kelas IV" },
      { key: "fase", label: "Fase", kind: "select", options: FASE_OPTIONS },
      { key: "mataPelajaran", label: "Mata pelajaran", kind: "text", required: true },
      { key: "topik", label: "Topik / materi pokok", kind: "text", required: true },
      { key: "model", label: "Model pembelajaran", kind: "text" },
      { key: "pendekatan", label: "Pendekatan", kind: "text" },
      { key: "tujuan", label: "Tujuan pembelajaran", kind: "richtext", required: true },
      { key: "cover", label: "Gambar sampul produk", kind: "image", accept: "image" },
    ],
  },
  rancangan: {
    key: "rancangan",
    label: "Dokumen Rancangan",
    plural: "Dokumen Rancangan Pembelajaran",
    description: "Modul ajar / RPP lengkap beserta berkas dokumennya.",
    icon: "file",
    group: "karya",
    pages: ["uts", "uas"],
    fixedSubmenu: "rancangan",
    cycle: "required",
    linksProduct: true,
    titleLabel: "Judul dokumen",
    summaryLabel: "Deskripsi dokumen",
    fields: [
      { key: "versi", label: "Versi", kind: "text", placeholder: "mis. 1.0" },
      { key: "file", label: "Berkas dokumen", kind: "file", required: true, accept: "doc", help: "PDF paling nyaman dipratinjau di halaman publik." },
      { key: "url", label: "Tautan dokumen (opsional)", kind: "url", placeholder: "https://…" },
      lampiran,
    ],
  },
  materi: {
    key: "materi",
    label: "Materi Pembelajaran",
    plural: "Materi Pembelajaran",
    description: "Ringkasan, teks materi, gambar, dan lampiran.",
    icon: "book",
    group: "karya",
    pages: ["uts", "uas"],
    fixedSubmenu: "materi",
    cycle: "required",
    linksProduct: true,
    titleLabel: "Judul materi",
    summaryLabel: "Ringkasan materi",
    fields: [
      { key: "teks", label: "Isi materi", kind: "richtext", required: true },
      { key: "gambar", label: "Gambar", kind: "image", accept: "image" },
      lampiran,
    ],
  },
  media_ajar: {
    key: "media_ajar",
    label: "Media Pembelajaran",
    plural: "Media Pembelajaran",
    description: "Media ajar: deskripsi, gambar, tautan, dan berkas pendukung.",
    icon: "image",
    group: "karya",
    pages: ["uts", "uas"],
    fixedSubmenu: "media",
    cycle: "required",
    linksProduct: true,
    titleLabel: "Nama media",
    summaryLabel: "Deskripsi media",
    fields: [
      { key: "gambar", label: "Gambar media", kind: "image", accept: "image" },
      { key: "url", label: "Tautan media (opsional)", kind: "url", placeholder: "https://…" },
      lampiran,
    ],
  },
  asesmen: {
    key: "asesmen",
    label: "Instrumen Asesmen",
    plural: "Instrumen Asesmen",
    description: "Jenis asesmen, instrumen, rubrik, dan lampiran.",
    icon: "clipboard",
    group: "karya",
    pages: ["uts", "uas"],
    fixedSubmenu: "asesmen",
    cycle: "required",
    linksProduct: true,
    titleLabel: "Nama instrumen",
    summaryLabel: "Deskripsi asesmen",
    fields: [
      { key: "jenis", label: "Jenis asesmen", kind: "select", required: true, options: ASESMEN_JENIS },
      { key: "instrumen", label: "Instrumen", kind: "richtext", required: true, help: "Mendukung tabel sederhana dengan format | kolom | kolom |." },
      { key: "rubrik", label: "Rubrik penilaian", kind: "richtext" },
      lampiran,
    ],
  },
  refleksi: {
    key: "refleksi",
    label: "Refleksi",
    plural: "Refleksi Praktik & Kompetensi",
    description: "Refleksi praktik mengajar (UTS) serta refleksi dan pengembangan kompetensi (UAS).",
    icon: "bulb",
    group: "karya",
    pages: ["uts", "uas"],
    fixedSubmenu: "refleksi",
    cycle: "required",
    linksProduct: true,
    titleLabel: "Judul refleksi",
    summaryLabel: "Ringkasan refleksi",
    fields: [
      { key: "konteks", label: "Konteks pembelajaran", kind: "richtext" },
      { key: "pengalaman", label: "Pengalaman praktik", kind: "richtext", required: true },
      { key: "berhasil", label: "Hal yang berhasil", kind: "richtext" },
      { key: "tantangan", label: "Tantangan", kind: "richtext" },
      { key: "pembelajaran", label: "Pembelajaran yang diperoleh", kind: "richtext", required: true },
      { key: "rencana", label: "Rencana perbaikan", kind: "richtext" },
      { key: "kompetensi", label: "Pengembangan kompetensi", kind: "richtext", help: "Terutama untuk halaman UAS." },
      lampiran,
    ],
  },
  profil: {
    key: "profil",
    label: "Profil Diri",
    plural: "Profil Diri",
    description: "Bagian halaman Profil Diri: identitas, pendidikan, pengalaman, pelatihan, kompetensi, visi, filosofi, nilai, motivasi.",
    icon: "user",
    group: "profil",
    pages: ["profil"],
    fixedSubmenu: null,
    cycle: "none",
    linksProduct: false,
    titleLabel: "Label / judul",
    summaryLabel: null,
    fields: [
      { key: "isi", label: "Isi", kind: "richtext", required: true },
      { key: "gambar", label: "Gambar pendukung", kind: "image", accept: "image" },
    ],
  },
  penutup: {
    key: "penutup",
    label: "Penutup",
    plural: "Penutup",
    description: "Harapan dan doa, terima kasih, refleksi perjalanan, komitmen, dan pesan akhir.",
    icon: "heart",
    group: "penutup",
    pages: ["penutup"],
    fixedSubmenu: null,
    cycle: "none",
    linksProduct: false,
    titleLabel: "Judul",
    summaryLabel: null,
    fields: [
      { key: "isi", label: "Isi", kind: "richtext", required: true },
      { key: "gambar", label: "Gambar pendukung", kind: "image", accept: "image" },
    ],
  },
  siklus: {
    key: "siklus",
    label: "Siklus PPL",
    plural: "Siklus PPL (kartu Beranda)",
    description: "Kartu siklus PPL di Beranda. Jumlah kartu mengikuti jumlah entri ini.",
    icon: "compass",
    group: "beranda",
    pages: ["beranda"],
    fixedSubmenu: "siklus",
    cycle: "required",
    linksProduct: false,
    titleLabel: "Judul siklus",
    summaryLabel: "Ringkasan siklus",
    fields: [{ key: "fokus", label: "Fokus / tema siklus", kind: "text", required: true }],
  },
  perjalanan: {
    key: "perjalanan",
    label: "Perjalanan Belajar",
    plural: "Perjalanan Belajar (linimasa Beranda)",
    description: "Tahapan perjalanan PPG pada linimasa di Beranda.",
    icon: "flag",
    group: "beranda",
    pages: ["beranda"],
    fixedSubmenu: "perjalanan",
    cycle: "none",
    linksProduct: false,
    titleLabel: "Judul tahapan",
    summaryLabel: "Uraian tahapan",
    fields: [{ key: "periode", label: "Periode / waktu", kind: "text", placeholder: "mis. Februari – Maret" }],
  },
  video: {
    key: "video",
    label: "Video",
    plural: "Video",
    description: "Video tambahan: tautan (YouTube, Vimeo, Google Drive, URL MP4) dan/atau berkas MP4. Dapat ditempatkan di halaman/submenu mana pun.",
    icon: "video",
    group: "video",
    pages: ["beranda", "profil", "uts", "uas", "penutup"],
    fixedSubmenu: null,
    cycle: "optional",
    linksProduct: true,
    titleLabel: "Judul video",
    summaryLabel: "Deskripsi video",
    fields: [
      { key: "url", label: "Tautan video", kind: "url", placeholder: "https://www.youtube.com/watch?v=…" },
      { key: "file", label: "Berkas video (MP4)", kind: "file", accept: "video" },
      { key: "poster", label: "Gambar sampul (opsional)", kind: "image", accept: "image" },
    ],
    isComplete: (e) => Boolean(e.data.url) || Boolean(e.data.file),
  },
};

export const CONTENT_TYPE_KEYS = Object.keys(CONTENT_TYPES) as ContentTypeKey[];

export const TYPE_GROUPS: { key: TypeDef["group"]; label: string }[] = [
  { key: "karya", label: "Produk UTS & UAS" },
  { key: "profil", label: "Profil Diri" },
  { key: "penutup", label: "Penutup" },
  { key: "beranda", label: "Beranda" },
  { key: "video", label: "Video" },
];

export function isContentType(v: unknown): v is ContentTypeKey {
  return typeof v === "string" && v in CONTENT_TYPES;
}

export function emptyFieldValue(f: FieldDef): unknown {
  switch (f.kind) {
    case "files":
      return [];
    case "image":
    case "file":
    case "number":
      return null;
    default:
      return f.default ?? "";
  }
}

export function emptyData(def: TypeDef): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of def.fields) out[f.key] = emptyFieldValue(f);
  return out;
}

export function isFilled(v: unknown): boolean {
  if (v == null) return false;
  if (typeof v === "string") return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

/** Kelengkapan entri berdasarkan field `required` (+ ringkasan bila relevan) */
export function entryCompleteness(e: {
  type: ContentTypeKey;
  title: string;
  summary: string;
  data: Record<string, unknown>;
}): { filled: number; total: number; complete: boolean } {
  const def = CONTENT_TYPES[e.type];
  if (!def) return { filled: 0, total: 0, complete: false };
  const req = def.fields.filter((f) => f.required);
  let filled = req.filter((f) => isFilled(e.data?.[f.key])).length;
  let total = req.length;
  if (def.summaryLabel) {
    total += 1;
    if (isFilled(e.summary)) filled += 1;
  }
  if (def.isComplete) {
    total += 1;
    if (def.isComplete(e)) filled += 1;
  }
  return { filled, total, complete: total === 0 ? true : filled === total };
}

/* ------------------------------------------------------------------ */
/* Entri                                                               */
/* ------------------------------------------------------------------ */

export type EntryStatus = "published" | "draft";
export type EntryAccess = "public" | "private";

export const STATUS_LABEL: Record<EntryStatus, string> = { published: "Terbit", draft: "Draf" };
export const ACCESS_LABEL: Record<EntryAccess, string> = { public: "Publik", private: "Terbatas" };

export interface EntryRecord {
  id: number;
  type: ContentTypeKey;
  title: string;
  summary: string;
  page: PageKey;
  submenu: string | null;
  cycle: number | null;
  productId: number | null;
  status: EntryStatus;
  access: EntryAccess;
  sortOrder: number;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

/* ------------------------------------------------------------------ */
/* Pengaturan situs                                                    */
/* ------------------------------------------------------------------ */

export type SettingKind = "text" | "textarea" | "url" | "image" | "color" | "toggle";

export interface SettingField {
  key: string;
  label: string;
  kind: SettingKind;
  group: string;
  default: string;
  help?: string;
  maxLength?: number;
}

export const SETTING_FIELDS: SettingField[] = [
  // Identitas situs
  { key: "siteName", label: "Nama website", kind: "text", group: "Identitas Website", default: "E-Portofolio Fatimah Azzahra’" },
  { key: "siteSubtitle", label: "Subjudul", kind: "text", group: "Identitas Website", default: "Jejak Belajar, Tumbuh, dan Mengabdi" },
  { key: "tagline", label: "Tagline", kind: "text", group: "Identitas Website", default: "Belajar • Berkembang • Berdampak" },
  // Pemilik
  { key: "ownerName", label: "Nama pemilik", kind: "text", group: "Identitas Pemilik", default: "Fatimah Azzahra’" },
  { key: "program", label: "Program", kind: "text", group: "Identitas Pemilik", default: "PPG Prajabatan, Bidang Studi PGSD" },
  { key: "university", label: "Perguruan tinggi", kind: "text", group: "Identitas Pemilik", default: "Universitas Trunodjoyo Madura" },
  { key: "pplSchool", label: "Tempat PPL", kind: "text", group: "Identitas Pemilik", default: "UPTD SDN Banyuajuh 2" },
  { key: "profilePhoto", label: "Foto profil", kind: "image", group: "Identitas Pemilik", default: "", help: "Kosongkan untuk memakai placeholder ilustratif yang netral." },
  { key: "profilePhotoAlt", label: "Teks alternatif foto profil", kind: "text", group: "Identitas Pemilik", default: "" },
  // Beranda
  { key: "heroTitle", label: "Judul utama beranda", kind: "text", group: "Beranda", default: "Selamat Datang di Ruang Belajar Saya" },
  { key: "heroSubtitle", label: "Subjudul beranda", kind: "textarea", group: "Beranda", default: "Jejak belajar, praktik, refleksi, dan pengembangan diri dalam perjalanan menjadi guru profesional." },
  { key: "homeDescription", label: "Deskripsi / ringkasan perjalanan PPG", kind: "textarea", group: "Beranda", default: "E-portofolio ini mendokumentasikan perjalanan, hasil karya, praktik pembelajaran, refleksi, dan pengembangan kompetensi selama mengikuti Program Pendidikan Profesi Guru (PPG) Prajabatan bidang Pendidikan Guru Sekolah Dasar (PGSD).", maxLength: 1500 },
  { key: "btnPrimary", label: "Teks tombol 1 (menuju bagian Jelajahi Portofolio)", kind: "text", group: "Tombol Beranda", default: "Jelajahi Portofolio" },
  { key: "btnSecondary", label: "Teks tombol 2 (menuju Profil Diri)", kind: "text", group: "Tombol Beranda", default: "Kenali Saya" },
  { key: "btnTertiary", label: "Teks tombol 3 (menuju Perjalanan PPG)", kind: "text", group: "Tombol Beranda", default: "Lihat Perjalanan PPG" },
  { key: "homeClosingTitle", label: "Judul pesan penutup beranda", kind: "text", group: "Beranda", default: "Terima Kasih Sudah Berkunjung" },
  { key: "homeClosingText", label: "Isi pesan penutup beranda", kind: "textarea", group: "Beranda", default: "Semoga e-portofolio ini menjadi ruang belajar bersama. Silakan jelajahi dokumen, praktik, dan refleksi dalam perjalanan saya menjadi guru profesional.", maxLength: 1000 },
  { key: "closingIntro", label: "Kalimat pengantar halaman Penutup", kind: "textarea", group: "Halaman Penutup", default: "Sebuah jeda untuk bersyukur, berharap, dan berkomitmen melangkah lebih jauh.", maxLength: 600 },
  // Footer & kontak
  { key: "footerText", label: "Teks footer", kind: "textarea", group: "Footer & Kontak", default: "Membangun pembelajaran yang bermakna bagi murid sekolah dasar.", maxLength: 600 },
  { key: "footerCopyright", label: "Hak cipta", kind: "text", group: "Footer & Kontak", default: "© Fatimah Azzahra’. Seluruh hak dilindungi." },
  { key: "contactEmail", label: "Email kontak", kind: "text", group: "Footer & Kontak", default: "", help: "Kosong = tidak ditampilkan." },
  { key: "contactPhone", label: "Telepon / WhatsApp", kind: "text", group: "Footer & Kontak", default: "" },
  { key: "contactLink", label: "Tautan profesional (LinkedIn, dsb.)", kind: "url", group: "Footer & Kontak", default: "" },
  // Tema
  { key: "colorPrimary", label: "Biru langit (utama)", kind: "color", group: "Warna Tema", default: "#1b6fb5" },
  { key: "colorTeal", label: "Turquoise / teal", kind: "color", group: "Warna Tema", default: "#14a39a" },
  { key: "colorLeaf", label: "Hijau taman", kind: "color", group: "Warna Tema", default: "#46a964" },
  { key: "colorSun", label: "Kuning hangat (tombol utama)", kind: "color", group: "Warna Tema", default: "#fbbf24" },
  { key: "colorCoral", label: "Coral / peach (aksen)", kind: "color", group: "Warna Tema", default: "#ff8a6b" },
  // Visibilitas
  { key: "showHomeCycles", label: "Tampilkan kartu Siklus PPL di Beranda", kind: "toggle", group: "Visibilitas Bagian", default: "1" },
  { key: "showHomeExplore", label: "Tampilkan bagian Jelajahi UTS & UAS di Beranda", kind: "toggle", group: "Visibilitas Bagian", default: "1" },
  { key: "showHomeJourney", label: "Tampilkan Perjalanan Belajar di Beranda", kind: "toggle", group: "Visibilitas Bagian", default: "1" },
  { key: "showHomeVideos", label: "Tampilkan video di Beranda (bila ada)", kind: "toggle", group: "Visibilitas Bagian", default: "1" },
  { key: "showHomeClosing", label: "Tampilkan pesan penutup di Beranda", kind: "toggle", group: "Visibilitas Bagian", default: "1" },
  { key: "showContact", label: "Tampilkan informasi kontak di footer", kind: "toggle", group: "Visibilitas Bagian", default: "1" },
  { key: "showPrivacyNote", label: "Tampilkan catatan 'sebagian dokumen bersifat terbatas'", kind: "toggle", group: "Visibilitas Bagian", default: "1" },
  // Gambar halaman (dapat diganti pemilik dengan foto sendiri; kosong = pakai ilustrasi bawaan)
  { key: "imageHero", label: "Banner utama Beranda", kind: "image", group: "Gambar Halaman", default: "", help: "Kosongkan untuk memakai ilustrasi bawaan. Unggah foto Anda sendiri di Pengaturan → Berkas, lalu tempel URL /api/media/... di sini." },
  { key: "imageHomePhoto", label: "Foto di kartu perkenalan Beranda", kind: "image", group: "Gambar Halaman", default: "" },
  { key: "imageHomeJourney", label: "Gambar bagian Perjalanan Belajar (Beranda)", kind: "image", group: "Gambar Halaman", default: "" },
  { key: "imageUtsCard", label: "Gambar kartu UTS (Beranda)", kind: "image", group: "Gambar Halaman", default: "" },
  { key: "imageUasCard", label: "Gambar kartu UAS (Beranda)", kind: "image", group: "Gambar Halaman", default: "" },
  { key: "imageProfilHero", label: "Banner halaman Profil Diri", kind: "image", group: "Gambar Halaman", default: "" },
  { key: "imageUtsHero", label: "Banner halaman UTS", kind: "image", group: "Gambar Halaman", default: "" },
  { key: "imageUasHero", label: "Banner halaman UAS", kind: "image", group: "Gambar Halaman", default: "" },
  { key: "imagePenutupHero", label: "Banner halaman Penutup", kind: "image", group: "Teks Alternatif Gambar", default: "" },
];

/**
 * Teks alternatif untuk gambar halaman. Field ini TIDAK dirender sebagai baris sendiri
 * (agar tidak dobel dengan kolom yang ada di blok "Gambar Halaman"), tetapi tetap
 * terdaftar sebagai pengaturan yang valid sehingga nilainya tersimpan & terbaca.
 */
export const SETTING_ALT_FIELDS: SettingField[] = [
  { key: "imageHeroAlt", label: "Teks alternatif — banner Beranda", kind: "text", group: "Teks Alternatif Gambar", default: "" },
  { key: "imageHomePhotoAlt", label: "Teks alternatif — foto di Beranda", kind: "text", group: "Teks Alternatif Gambar", default: "" },
  { key: "imageHomeJourneyAlt", label: "Teks alternatif — Perjalanan Belajar", kind: "text", group: "Teks Alternatif Gambar", default: "" },
  { key: "imageUtsCardAlt", label: "Teks alternatif — kartu UTS", kind: "text", group: "Teks Alternatif Gambar", default: "" },
  { key: "imageUasCardAlt", label: "Teks alternatif — kartu UAS", kind: "text", group: "Teks Alternatif Gambar", default: "" },
  { key: "imageProfilHeroAlt", label: "Teks alternatif — banner Profil Diri", kind: "text", group: "Teks Alternatif Gambar", default: "" },
  { key: "imageUtsHeroAlt", label: "Teks alternatif — banner UTS", kind: "text", group: "Teks Alternatif Gambar", default: "" },
  { key: "imageUasHeroAlt", label: "Teks alternatif — banner UAS", kind: "text", group: "Teks Alternatif Gambar", default: "" },
  { key: "imagePenutupHeroAlt", label: "Teks alternatif — banner Penutup", kind: "text", group: "Teks Alternatif Gambar", default: "" },
];

export type SettingKey = string;
export type Settings = Record<string, string>;

export const SETTING_DEFAULTS: Settings = Object.fromEntries([...SETTING_FIELDS, ...SETTING_ALT_FIELDS].map((f) => [f.key, f.default]));
export const SETTING_GROUPS = Array.from(new Set(SETTING_FIELDS.map((f) => f.group)));
export const HEX_RE = /^#[0-9a-fA-F]{6}$/;

/* ------------------------------------------------------------------ */
/* Util tampilan                                                       */
/* ------------------------------------------------------------------ */

export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "0 B";
  if (n < 1024) return `${n} B`;
  if (n < MB) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / MB).toFixed(1)} MB`;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(iso));
  } catch {
    return iso;
  }
}
