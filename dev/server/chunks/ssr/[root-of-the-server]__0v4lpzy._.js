module.exports = [
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/net [external] (net, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),
"[externals]/querystring [external] (querystring, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("querystring", () => require("querystring"));

module.exports = mod;
}),
"[externals]/tls [external] (tls, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[externals]/buffer [external] (buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),
"[project]/src/db/index.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "connectPool",
    ()=>connectPool,
    "getDatabaseUrl",
    ()=>getDatabaseUrl,
    "getPool",
    ()=>getPool,
    "getSql",
    ()=>getSql,
    "normalizeDbError",
    ()=>normalizeDbError,
    "query",
    ()=>query,
    "transaction",
    ()=>transaction
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$neondatabase$2f$serverless$2f$index$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@neondatabase/serverless/index.mjs [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$ws$2f$wrapper$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/ws/wrapper.mjs [app-rsc] (ecmascript) <locals>");
;
;
__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$neondatabase$2f$serverless$2f$index$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["neonConfig"].webSocketConstructor = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$ws$2f$wrapper$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["default"];
function getDatabaseUrl() {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) {
        throw new Error("DATABASE_URL belum diatur. Salin .env.example menjadi .env lalu isi dengan Connection String dari Neon.");
    }
    return url;
}
function normalizeDbError(err) {
    if (err instanceof Error) return err;
    if (typeof err === "object" && err !== null) {
        const obj = err;
        if (obj.error instanceof Error) return obj.error;
        if (typeof obj.message === "string" && obj.message) {
            return new Error(obj.message, {
                cause: err
            });
        }
    }
    return new Error(String(err));
}
const globalForDb = globalThis;
function getPool() {
    const url = getDatabaseUrl();
    if (!globalForDb.__neonPool || globalForDb.__neonPoolUrl !== url) {
        globalForDb.__neonPool = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$neondatabase$2f$serverless$2f$index$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Pool"]({
            connectionString: url
        });
        globalForDb.__neonPoolUrl = url;
    }
    return globalForDb.__neonPool;
}
async function connectPool() {
    try {
        return await getPool().connect();
    } catch (err) {
        throw normalizeDbError(err);
    }
}
function getSql() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$neondatabase$2f$serverless$2f$index$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["neon"])(getDatabaseUrl());
}
async function query(text, params = []) {
    try {
        const res = await getPool().query(text, params);
        return res.rows;
    } catch (err) {
        throw normalizeDbError(err);
    }
}
async function transaction(callback) {
    const client = await connectPool();
    try {
        await client.query("BEGIN");
        const wrappedClient = {
            query: async (text, params = [])=>{
                const res = await client.query(text, params);
                return {
                    rows: res.rows,
                    rowCount: res.rowCount
                };
            }
        };
        const result = await callback(wrappedClient);
        await client.query("COMMIT");
        return result;
    } catch (err) {
        await client.query("ROLLBACK").catch(()=>{});
        throw normalizeDbError(err);
    } finally{
        client.release();
    }
}
}),
"[project]/src/db/init.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Inisialisasi skema idempotent yang dijalankan otomatis saat aplikasi pertama kali
 * menyentuh database (lihat src/db/bootstrap.ts).
 */ __turbopack_context__.s([
    "INIT_SQL",
    ()=>INIT_SQL
]);
const INIT_SQL = `
CREATE TABLE IF NOT EXISTS "settings" (
  "key" text PRIMARY KEY NOT NULL,
  "value" text DEFAULT '' NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "entries" (
  "id" serial PRIMARY KEY NOT NULL,
  "type" text NOT NULL,
  "title" text NOT NULL,
  "summary" text DEFAULT '' NOT NULL,
  "page" text NOT NULL,
  "submenu" text,
  "cycle" integer,
  "product_id" integer,
  "status" text DEFAULT 'published' NOT NULL,
  "access" text DEFAULT 'public' NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "data" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

DO $$ BEGIN
 ALTER TABLE "entries" ADD CONSTRAINT "entries_product_id_entries_id_fk" 
 FOREIGN KEY ("product_id") REFERENCES "public"."entries"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS "entries_type_idx" ON "entries" USING btree ("type");
CREATE INDEX IF NOT EXISTS "entries_place_idx" ON "entries" USING btree ("page","submenu","cycle");
CREATE INDEX IF NOT EXISTS "entries_product_idx" ON "entries" USING btree ("product_id");
CREATE INDEX IF NOT EXISTS "entries_order_idx" ON "entries" USING btree ("sort_order");

CREATE TABLE IF NOT EXISTS "media" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "original_name" text NOT NULL,
  "mime" text NOT NULL,
  "size" integer NOT NULL,
  "access" text DEFAULT 'private' NOT NULL,
  "content" bytea NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "media_name_unique" UNIQUE("name")
);
CREATE INDEX IF NOT EXISTS "media_access_idx" ON "media" USING btree ("access");

CREATE TABLE IF NOT EXISTS "admin_users" (
  "id" serial PRIMARY KEY NOT NULL,
  "username" text NOT NULL,
  "password_hash" text NOT NULL,
  "must_change_password" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "admin_users_username_unique" UNIQUE("username")
);

CREATE TABLE IF NOT EXISTS "admin_sessions" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
DO $$ BEGIN
  ALTER TABLE "entries" ADD CONSTRAINT "entries_product_id_entries_id_fk"
FOREIGN KEY ("product_id") REFERENCES "public"."entries"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE INDEX IF NOT EXISTS "admin_sessions_user_idx" ON "admin_sessions" USING btree ("user_id");
CREATE INDEX IF NOT EXISTS "admin_sessions_exp_idx" ON "admin_sessions" USING btree ("expires_at");
`;
}),
"[project]/src/db/bootstrap.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ensureReady",
    ()=>ensureReady
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$init$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/init.ts [app-rsc] (ecmascript)");
;
;
const g = globalThis;
function ensureReady() {
    if (!g.__epReady) {
        g.__epReady = run().catch((e)=>{
            g.__epReady = undefined;
            throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["normalizeDbError"])(e);
        });
    }
    return g.__epReady;
}
async function run() {
    const client = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["connectPool"])();
    try {
        await client.query("select pg_advisory_lock(727401)").catch(()=>{});
        await client.query(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$init$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["INIT_SQL"]);
        // import dinamis agar tidak ada siklus impor saat modul dimuat
        const { runSeed } = await __turbopack_context__.A("[project]/src/lib/seed.ts [app-rsc] (ecmascript, async loader)");
        const { ensureAdminUser } = await __turbopack_context__.A("[project]/src/lib/password.ts [app-rsc] (ecmascript, async loader)");
        await runSeed();
        await ensureAdminUser();
    } finally{
        await client.query("select pg_advisory_unlock(727401)").catch(()=>{});
        client.release();
    }
}
}),
"[project]/src/lib/errors.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "HttpError",
    ()=>HttpError
]);
class HttpError extends Error {
    status;
    constructor(status, message){
        super(message);
        this.status = status;
    }
}
}),
"[project]/src/lib/types.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * SUMBER KEBENARAN TUNGGAL untuk struktur konten.
 * Dipakai oleh: form admin, validasi API, renderer halaman publik, seed, dashboard, dan backup.
 * Menambah field = cukup mengubah definisi di file ini.
 */ __turbopack_context__.s([
    "ACCEPT_BY_KIND",
    ()=>ACCEPT_BY_KIND,
    "ACCESS_LABEL",
    ()=>ACCESS_LABEL,
    "ALLOWED_UPLOADS",
    ()=>ALLOWED_UPLOADS,
    "ALL_CYCLES",
    ()=>ALL_CYCLES,
    "ASESMEN_JENIS",
    ()=>ASESMEN_JENIS,
    "CONTENT_TYPES",
    ()=>CONTENT_TYPES,
    "CONTENT_TYPE_KEYS",
    ()=>CONTENT_TYPE_KEYS,
    "CYCLE_PAGES",
    ()=>CYCLE_PAGES,
    "FASE_OPTIONS",
    ()=>FASE_OPTIONS,
    "HEX_RE",
    ()=>HEX_RE,
    "MAIN_NAV",
    ()=>MAIN_NAV,
    "MB",
    ()=>MB,
    "MEDIA_NAME_RE",
    ()=>MEDIA_NAME_RE,
    "MEDIA_URL_RE",
    ()=>MEDIA_URL_RE,
    "PAGES",
    ()=>PAGES,
    "PAGE_KEYS",
    ()=>PAGE_KEYS,
    "SETTING_ALT_FIELDS",
    ()=>SETTING_ALT_FIELDS,
    "SETTING_DEFAULTS",
    ()=>SETTING_DEFAULTS,
    "SETTING_FIELDS",
    ()=>SETTING_FIELDS,
    "SETTING_GROUPS",
    ()=>SETTING_GROUPS,
    "STATUS_LABEL",
    ()=>STATUS_LABEL,
    "SUBMENUS",
    ()=>SUBMENUS,
    "TYPE_GROUPS",
    ()=>TYPE_GROUPS,
    "emptyData",
    ()=>emptyData,
    "emptyFieldValue",
    ()=>emptyFieldValue,
    "entryCompleteness",
    ()=>entryCompleteness,
    "formatBytes",
    ()=>formatBytes,
    "formatDate",
    ()=>formatDate,
    "hrefForCycle",
    ()=>hrefForCycle,
    "isContentType",
    ()=>isContentType,
    "isFilled",
    ()=>isFilled,
    "pageForCycle",
    ()=>pageForCycle,
    "submenuLabel",
    ()=>submenuLabel
]);
const PAGE_KEYS = [
    "beranda",
    "profil",
    "uts",
    "uas",
    "penutup"
];
const PAGES = {
    beranda: {
        label: "Beranda",
        href: "/"
    },
    profil: {
        label: "Profil Diri",
        href: "/profil"
    },
    uts: {
        label: "UTS",
        href: "/uts"
    },
    uas: {
        label: "UAS",
        href: "/uas"
    },
    penutup: {
        label: "Penutup",
        href: "/penutup"
    }
};
const MAIN_NAV = PAGE_KEYS.map((k)=>({
        key: k,
        ...PAGES[k]
    }));
const ASSESS_SUBMENUS = [
    {
        key: "identitas",
        label: "Identitas Produk Terpilih",
        short: "Identitas Produk",
        icon: "idcard"
    },
    {
        key: "rancangan",
        label: "Dokumen Rancangan Pembelajaran Lengkap",
        short: "Rancangan",
        icon: "file"
    },
    {
        key: "materi",
        label: "Materi Pembelajaran",
        short: "Materi",
        icon: "book"
    },
    {
        key: "media",
        label: "Media Pembelajaran",
        short: "Media",
        icon: "image"
    },
    {
        key: "asesmen",
        label: "Instrumen Asesmen",
        short: "Asesmen",
        icon: "clipboard"
    },
    {
        key: "refleksi",
        label: "Refleksi Praktik Mengajar",
        short: "Refleksi",
        icon: "bulb"
    }
];
const SUBMENUS = {
    beranda: [
        {
            key: "siklus",
            label: "Siklus PPL",
            short: "Siklus",
            icon: "compass"
        },
        {
            key: "perjalanan",
            label: "Perjalanan Belajar",
            short: "Perjalanan",
            icon: "flag"
        },
        {
            key: "video",
            label: "Video",
            short: "Video",
            icon: "video"
        }
    ],
    profil: [
        {
            key: "identitas",
            label: "Identitas Singkat",
            short: "Identitas",
            icon: "idcard"
        },
        {
            key: "pendidikan",
            label: "Riwayat Pendidikan",
            short: "Pendidikan",
            icon: "cap"
        },
        {
            key: "pengalaman",
            label: "Pengalaman",
            short: "Pengalaman",
            icon: "layers"
        },
        {
            key: "pelatihan",
            label: "Pelatihan",
            short: "Pelatihan",
            icon: "clipboard"
        },
        {
            key: "kompetensi",
            label: "Kompetensi",
            short: "Kompetensi",
            icon: "star"
        },
        {
            key: "visi",
            label: "Visi Menjadi Guru",
            short: "Visi",
            icon: "compass"
        },
        {
            key: "filosofi",
            label: "Filosofi Mengajar",
            short: "Filosofi",
            icon: "bulb"
        },
        {
            key: "nilai",
            label: "Nilai dan Prinsip Pendidikan",
            short: "Nilai",
            icon: "heart"
        },
        {
            key: "motivasi",
            label: "Motivasi Mengikuti PPG",
            short: "Motivasi",
            icon: "sprout"
        }
    ],
    uts: ASSESS_SUBMENUS,
    uas: ASSESS_SUBMENUS.map((s)=>s.key === "refleksi" ? {
            ...s,
            label: "Refleksi dan Pengembangan Kompetensi",
            short: "Refleksi & Kompetensi"
        } : s),
    penutup: [
        {
            key: "harapan",
            label: "Harapan dan Doa",
            short: "Harapan",
            icon: "sun"
        },
        {
            key: "terimakasih",
            label: "Ucapan Terima Kasih",
            short: "Terima Kasih",
            icon: "heart"
        },
        {
            key: "refleksi",
            label: "Refleksi Perjalanan",
            short: "Refleksi",
            icon: "bulb"
        },
        {
            key: "komitmen",
            label: "Komitmen Pengembangan Diri",
            short: "Komitmen",
            icon: "sprout"
        },
        {
            key: "pesan",
            label: "Pesan Akhir untuk Pembaca",
            short: "Pesan Akhir",
            icon: "message"
        }
    ]
};
function submenuLabel(page, key) {
    if (!key) return "—";
    return SUBMENUS[page]?.find((s)=>s.key === key)?.label ?? key;
}
const CYCLE_PAGES = {
    uts: [
        1
    ],
    uas: [
        2,
        3,
        4
    ]
};
const ALL_CYCLES = [
    1,
    2,
    3,
    4
];
function pageForCycle(cycle) {
    return cycle === 1 ? "uts" : "uas";
}
function hrefForCycle(cycle, menu) {
    const page = pageForCycle(cycle);
    const q = new URLSearchParams();
    if (menu) q.set("menu", menu);
    if (page === "uas") q.set("siklus", String(cycle));
    const s = q.toString();
    return `${PAGES[page].href}${s ? `?${s}` : ""}`;
}
const MEDIA_URL_RE = /^\/api\/media\/[a-z0-9][a-z0-9._-]{0,160}$/;
const MEDIA_NAME_RE = /^[a-z0-9][a-z0-9._-]{0,160}$/;
const MB = 1024 * 1024;
const ALLOWED_UPLOADS = {
    pdf: {
        mime: "application/pdf",
        group: "doc",
        max: 25 * MB
    },
    docx: {
        mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        group: "doc",
        max: 25 * MB
    },
    xlsx: {
        mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        group: "doc",
        max: 25 * MB
    },
    pptx: {
        mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        group: "doc",
        max: 40 * MB
    },
    jpg: {
        mime: "image/jpeg",
        group: "image",
        max: 10 * MB
    },
    jpeg: {
        mime: "image/jpeg",
        group: "image",
        max: 10 * MB
    },
    png: {
        mime: "image/png",
        group: "image",
        max: 10 * MB
    },
    webp: {
        mime: "image/webp",
        group: "image",
        max: 10 * MB
    },
    mp4: {
        mime: "video/mp4",
        group: "video",
        max: 60 * MB
    }
};
const ACCEPT_BY_KIND = {
    image: ".jpg,.jpeg,.png,.webp",
    doc: ".pdf,.docx,.xlsx,.pptx",
    video: ".mp4",
    any: Object.keys(ALLOWED_UPLOADS).map((e)=>`.${e}`).join(",")
};
const lampiran = {
    key: "lampiran",
    label: "Lampiran / berkas pendukung",
    kind: "files",
    accept: "any",
    help: "PDF, DOCX, XLSX, PPTX, gambar, atau MP4."
};
const FASE_OPTIONS = [
    {
        value: "",
        label: "Belum dipilih"
    },
    {
        value: "Fase A",
        label: "Fase A (kelas 1–2)"
    },
    {
        value: "Fase B",
        label: "Fase B (kelas 3–4)"
    },
    {
        value: "Fase C",
        label: "Fase C (kelas 5–6)"
    }
];
const ASESMEN_JENIS = [
    {
        value: "",
        label: "Belum dipilih"
    },
    {
        value: "Diagnostik",
        label: "Asesmen diagnostik"
    },
    {
        value: "Formatif",
        label: "Asesmen formatif"
    },
    {
        value: "Sumatif",
        label: "Asesmen sumatif"
    },
    {
        value: "Sikap",
        label: "Penilaian sikap / karakter"
    },
    {
        value: "Keterampilan",
        label: "Penilaian keterampilan / kinerja"
    },
    {
        value: "Lainnya",
        label: "Lainnya"
    }
];
const CONTENT_TYPES = {
    produk: {
        key: "produk",
        label: "Identitas Produk",
        plural: "Identitas Produk",
        description: "Identitas produk pembelajaran (kelas, fase, mata pelajaran, topik, model, tujuan). Satu produk ditandai 'terpilih' pada tiap siklus.",
        icon: "idcard",
        group: "karya",
        pages: [
            "uts",
            "uas"
        ],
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
                    {
                        value: "ya",
                        label: "Produk terpilih (tampil di UTS/UAS)"
                    },
                    {
                        value: "tidak",
                        label: "Kandidat saja (tidak ditampilkan)"
                    }
                ],
                help: "Hanya satu produk terpilih untuk setiap siklus. Memilih 'terpilih' menurunkan produk terpilih lain pada siklus yang sama. Materi, media, asesmen, dan refleksi tetap terkait ke produk tempat konten itu dibuat — untuk mengganti produk, ubah field 'Dikaitkan dengan produk terpilih' pada konten tersebut."
            },
            {
                key: "kelas",
                label: "Kelas",
                kind: "text",
                required: true,
                placeholder: "mis. Kelas IV"
            },
            {
                key: "fase",
                label: "Fase",
                kind: "select",
                options: FASE_OPTIONS
            },
            {
                key: "mataPelajaran",
                label: "Mata pelajaran",
                kind: "text",
                required: true
            },
            {
                key: "topik",
                label: "Topik / materi pokok",
                kind: "text",
                required: true
            },
            {
                key: "model",
                label: "Model pembelajaran",
                kind: "text"
            },
            {
                key: "pendekatan",
                label: "Pendekatan",
                kind: "text"
            },
            {
                key: "tujuan",
                label: "Tujuan pembelajaran",
                kind: "richtext",
                required: true
            },
            {
                key: "cover",
                label: "Gambar sampul produk",
                kind: "image",
                accept: "image"
            }
        ]
    },
    rancangan: {
        key: "rancangan",
        label: "Dokumen Rancangan",
        plural: "Dokumen Rancangan Pembelajaran",
        description: "Modul ajar / RPP lengkap beserta berkas dokumennya.",
        icon: "file",
        group: "karya",
        pages: [
            "uts",
            "uas"
        ],
        fixedSubmenu: "rancangan",
        cycle: "required",
        linksProduct: true,
        titleLabel: "Judul dokumen",
        summaryLabel: "Deskripsi dokumen",
        fields: [
            {
                key: "versi",
                label: "Versi",
                kind: "text",
                placeholder: "mis. 1.0"
            },
            {
                key: "file",
                label: "Berkas dokumen",
                kind: "file",
                required: true,
                accept: "doc",
                help: "PDF paling nyaman dipratinjau di halaman publik."
            },
            {
                key: "url",
                label: "Tautan dokumen (opsional)",
                kind: "url",
                placeholder: "https://…"
            },
            lampiran
        ]
    },
    materi: {
        key: "materi",
        label: "Materi Pembelajaran",
        plural: "Materi Pembelajaran",
        description: "Ringkasan, teks materi, gambar, dan lampiran.",
        icon: "book",
        group: "karya",
        pages: [
            "uts",
            "uas"
        ],
        fixedSubmenu: "materi",
        cycle: "required",
        linksProduct: true,
        titleLabel: "Judul materi",
        summaryLabel: "Ringkasan materi",
        fields: [
            {
                key: "teks",
                label: "Isi materi",
                kind: "richtext",
                required: true
            },
            {
                key: "gambar",
                label: "Gambar",
                kind: "image",
                accept: "image"
            },
            lampiran
        ]
    },
    media_ajar: {
        key: "media_ajar",
        label: "Media Pembelajaran",
        plural: "Media Pembelajaran",
        description: "Media ajar: deskripsi, gambar, tautan, dan berkas pendukung.",
        icon: "image",
        group: "karya",
        pages: [
            "uts",
            "uas"
        ],
        fixedSubmenu: "media",
        cycle: "required",
        linksProduct: true,
        titleLabel: "Nama media",
        summaryLabel: "Deskripsi media",
        fields: [
            {
                key: "gambar",
                label: "Gambar media",
                kind: "image",
                accept: "image"
            },
            {
                key: "url",
                label: "Tautan media (opsional)",
                kind: "url",
                placeholder: "https://…"
            },
            lampiran
        ]
    },
    asesmen: {
        key: "asesmen",
        label: "Instrumen Asesmen",
        plural: "Instrumen Asesmen",
        description: "Jenis asesmen, instrumen, rubrik, dan lampiran.",
        icon: "clipboard",
        group: "karya",
        pages: [
            "uts",
            "uas"
        ],
        fixedSubmenu: "asesmen",
        cycle: "required",
        linksProduct: true,
        titleLabel: "Nama instrumen",
        summaryLabel: "Deskripsi asesmen",
        fields: [
            {
                key: "jenis",
                label: "Jenis asesmen",
                kind: "select",
                required: true,
                options: ASESMEN_JENIS
            },
            {
                key: "instrumen",
                label: "Instrumen",
                kind: "richtext",
                required: true,
                help: "Mendukung tabel sederhana dengan format | kolom | kolom |."
            },
            {
                key: "rubrik",
                label: "Rubrik penilaian",
                kind: "richtext"
            },
            lampiran
        ]
    },
    refleksi: {
        key: "refleksi",
        label: "Refleksi",
        plural: "Refleksi Praktik & Kompetensi",
        description: "Refleksi praktik mengajar (UTS) serta refleksi dan pengembangan kompetensi (UAS).",
        icon: "bulb",
        group: "karya",
        pages: [
            "uts",
            "uas"
        ],
        fixedSubmenu: "refleksi",
        cycle: "required",
        linksProduct: true,
        titleLabel: "Judul refleksi",
        summaryLabel: "Ringkasan refleksi",
        fields: [
            {
                key: "konteks",
                label: "Konteks pembelajaran",
                kind: "richtext"
            },
            {
                key: "pengalaman",
                label: "Pengalaman praktik",
                kind: "richtext",
                required: true
            },
            {
                key: "berhasil",
                label: "Hal yang berhasil",
                kind: "richtext"
            },
            {
                key: "tantangan",
                label: "Tantangan",
                kind: "richtext"
            },
            {
                key: "pembelajaran",
                label: "Pembelajaran yang diperoleh",
                kind: "richtext",
                required: true
            },
            {
                key: "rencana",
                label: "Rencana perbaikan",
                kind: "richtext"
            },
            {
                key: "kompetensi",
                label: "Pengembangan kompetensi",
                kind: "richtext",
                help: "Terutama untuk halaman UAS."
            },
            lampiran
        ]
    },
    profil: {
        key: "profil",
        label: "Profil Diri",
        plural: "Profil Diri",
        description: "Bagian halaman Profil Diri: identitas, pendidikan, pengalaman, pelatihan, kompetensi, visi, filosofi, nilai, motivasi.",
        icon: "user",
        group: "profil",
        pages: [
            "profil"
        ],
        fixedSubmenu: null,
        cycle: "none",
        linksProduct: false,
        titleLabel: "Label / judul",
        summaryLabel: null,
        fields: [
            {
                key: "isi",
                label: "Isi",
                kind: "richtext",
                required: true
            },
            {
                key: "gambar",
                label: "Gambar pendukung",
                kind: "image",
                accept: "image"
            }
        ]
    },
    penutup: {
        key: "penutup",
        label: "Penutup",
        plural: "Penutup",
        description: "Harapan dan doa, terima kasih, refleksi perjalanan, komitmen, dan pesan akhir.",
        icon: "heart",
        group: "penutup",
        pages: [
            "penutup"
        ],
        fixedSubmenu: null,
        cycle: "none",
        linksProduct: false,
        titleLabel: "Judul",
        summaryLabel: null,
        fields: [
            {
                key: "isi",
                label: "Isi",
                kind: "richtext",
                required: true
            },
            {
                key: "gambar",
                label: "Gambar pendukung",
                kind: "image",
                accept: "image"
            }
        ]
    },
    siklus: {
        key: "siklus",
        label: "Siklus PPL",
        plural: "Siklus PPL (kartu Beranda)",
        description: "Kartu siklus PPL di Beranda. Jumlah kartu mengikuti jumlah entri ini.",
        icon: "compass",
        group: "beranda",
        pages: [
            "beranda"
        ],
        fixedSubmenu: "siklus",
        cycle: "required",
        linksProduct: false,
        titleLabel: "Judul siklus",
        summaryLabel: "Ringkasan siklus",
        fields: [
            {
                key: "fokus",
                label: "Fokus / tema siklus",
                kind: "text",
                required: true
            }
        ]
    },
    perjalanan: {
        key: "perjalanan",
        label: "Perjalanan Belajar",
        plural: "Perjalanan Belajar (linimasa Beranda)",
        description: "Tahapan perjalanan PPG pada linimasa di Beranda.",
        icon: "flag",
        group: "beranda",
        pages: [
            "beranda"
        ],
        fixedSubmenu: "perjalanan",
        cycle: "none",
        linksProduct: false,
        titleLabel: "Judul tahapan",
        summaryLabel: "Uraian tahapan",
        fields: [
            {
                key: "periode",
                label: "Periode / waktu",
                kind: "text",
                placeholder: "mis. Februari – Maret"
            }
        ]
    },
    video: {
        key: "video",
        label: "Video",
        plural: "Video",
        description: "Video tambahan: tautan (YouTube, Vimeo, Google Drive, URL MP4) dan/atau berkas MP4. Dapat ditempatkan di halaman/submenu mana pun.",
        icon: "video",
        group: "video",
        pages: [
            "beranda",
            "profil",
            "uts",
            "uas",
            "penutup"
        ],
        fixedSubmenu: null,
        cycle: "optional",
        linksProduct: true,
        titleLabel: "Judul video",
        summaryLabel: "Deskripsi video",
        fields: [
            {
                key: "url",
                label: "Tautan video",
                kind: "url",
                placeholder: "https://www.youtube.com/watch?v=…"
            },
            {
                key: "file",
                label: "Berkas video (MP4)",
                kind: "file",
                accept: "video"
            },
            {
                key: "poster",
                label: "Gambar sampul (opsional)",
                kind: "image",
                accept: "image"
            }
        ],
        isComplete: (e)=>Boolean(e.data.url) || Boolean(e.data.file)
    }
};
const CONTENT_TYPE_KEYS = Object.keys(CONTENT_TYPES);
const TYPE_GROUPS = [
    {
        key: "karya",
        label: "Produk UTS & UAS"
    },
    {
        key: "profil",
        label: "Profil Diri"
    },
    {
        key: "penutup",
        label: "Penutup"
    },
    {
        key: "beranda",
        label: "Beranda"
    },
    {
        key: "video",
        label: "Video"
    }
];
function isContentType(v) {
    return typeof v === "string" && v in CONTENT_TYPES;
}
function emptyFieldValue(f) {
    switch(f.kind){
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
function emptyData(def) {
    const out = {};
    for (const f of def.fields)out[f.key] = emptyFieldValue(f);
    return out;
}
function isFilled(v) {
    if (v == null) return false;
    if (typeof v === "string") return v.trim().length > 0;
    if (Array.isArray(v)) return v.length > 0;
    return true;
}
function entryCompleteness(e) {
    const def = CONTENT_TYPES[e.type];
    if (!def) return {
        filled: 0,
        total: 0,
        complete: false
    };
    const req = def.fields.filter((f)=>f.required);
    let filled = req.filter((f)=>isFilled(e.data?.[f.key])).length;
    let total = req.length;
    if (def.summaryLabel) {
        total += 1;
        if (isFilled(e.summary)) filled += 1;
    }
    if (def.isComplete) {
        total += 1;
        if (def.isComplete(e)) filled += 1;
    }
    return {
        filled,
        total,
        complete: total === 0 ? true : filled === total
    };
}
const STATUS_LABEL = {
    published: "Terbit",
    draft: "Draf"
};
const ACCESS_LABEL = {
    public: "Publik",
    private: "Terbatas"
};
const SETTING_FIELDS = [
    // Identitas situs
    {
        key: "siteName",
        label: "Nama website",
        kind: "text",
        group: "Identitas Website",
        default: "E-Portofolio Fatimah Azzahra’"
    },
    {
        key: "siteSubtitle",
        label: "Subjudul",
        kind: "text",
        group: "Identitas Website",
        default: "Jejak Belajar, Tumbuh, dan Mengabdi"
    },
    {
        key: "tagline",
        label: "Tagline",
        kind: "text",
        group: "Identitas Website",
        default: "Belajar • Berkembang • Berdampak"
    },
    // Pemilik
    {
        key: "ownerName",
        label: "Nama pemilik",
        kind: "text",
        group: "Identitas Pemilik",
        default: "Fatimah Azzahra’"
    },
    {
        key: "program",
        label: "Program",
        kind: "text",
        group: "Identitas Pemilik",
        default: "PPG Prajabatan, Bidang Studi PGSD"
    },
    {
        key: "university",
        label: "Perguruan tinggi",
        kind: "text",
        group: "Identitas Pemilik",
        default: "Universitas Trunodjoyo Madura"
    },
    {
        key: "pplSchool",
        label: "Tempat PPL",
        kind: "text",
        group: "Identitas Pemilik",
        default: "UPTD SDN Banyuajuh 2"
    },
    {
        key: "profilePhoto",
        label: "Foto profil",
        kind: "image",
        group: "Identitas Pemilik",
        default: "",
        help: "Kosongkan untuk memakai placeholder ilustratif yang netral."
    },
    {
        key: "profilePhotoAlt",
        label: "Teks alternatif foto profil",
        kind: "text",
        group: "Identitas Pemilik",
        default: ""
    },
    // Beranda
    {
        key: "heroTitle",
        label: "Judul utama beranda",
        kind: "text",
        group: "Beranda",
        default: "Selamat Datang di Ruang Belajar Saya"
    },
    {
        key: "heroSubtitle",
        label: "Subjudul beranda",
        kind: "textarea",
        group: "Beranda",
        default: "Jejak belajar, praktik, refleksi, dan pengembangan diri dalam perjalanan menjadi guru profesional."
    },
    {
        key: "homeDescription",
        label: "Deskripsi / ringkasan perjalanan PPG",
        kind: "textarea",
        group: "Beranda",
        default: "E-portofolio ini mendokumentasikan perjalanan, hasil karya, praktik pembelajaran, refleksi, dan pengembangan kompetensi selama mengikuti Program Pendidikan Profesi Guru (PPG) Prajabatan bidang Pendidikan Guru Sekolah Dasar (PGSD).",
        maxLength: 1500
    },
    {
        key: "btnPrimary",
        label: "Teks tombol 1 (menuju bagian Jelajahi Portofolio)",
        kind: "text",
        group: "Tombol Beranda",
        default: "Jelajahi Portofolio"
    },
    {
        key: "btnSecondary",
        label: "Teks tombol 2 (menuju Profil Diri)",
        kind: "text",
        group: "Tombol Beranda",
        default: "Kenali Saya"
    },
    {
        key: "btnTertiary",
        label: "Teks tombol 3 (menuju Perjalanan PPG)",
        kind: "text",
        group: "Tombol Beranda",
        default: "Lihat Perjalanan PPG"
    },
    {
        key: "homeClosingTitle",
        label: "Judul pesan penutup beranda",
        kind: "text",
        group: "Beranda",
        default: "Terima Kasih Sudah Berkunjung"
    },
    {
        key: "homeClosingText",
        label: "Isi pesan penutup beranda",
        kind: "textarea",
        group: "Beranda",
        default: "Semoga e-portofolio ini menjadi ruang belajar bersama. Silakan jelajahi dokumen, praktik, dan refleksi dalam perjalanan saya menjadi guru profesional.",
        maxLength: 1000
    },
    {
        key: "closingIntro",
        label: "Kalimat pengantar halaman Penutup",
        kind: "textarea",
        group: "Halaman Penutup",
        default: "Sebuah jeda untuk bersyukur, berharap, dan berkomitmen melangkah lebih jauh.",
        maxLength: 600
    },
    // Footer & kontak
    {
        key: "footerText",
        label: "Teks footer",
        kind: "textarea",
        group: "Footer & Kontak",
        default: "Membangun pembelajaran yang bermakna bagi murid sekolah dasar.",
        maxLength: 600
    },
    {
        key: "footerCopyright",
        label: "Hak cipta",
        kind: "text",
        group: "Footer & Kontak",
        default: "© Fatimah Azzahra’. Seluruh hak dilindungi."
    },
    {
        key: "contactEmail",
        label: "Email kontak",
        kind: "text",
        group: "Footer & Kontak",
        default: "",
        help: "Kosong = tidak ditampilkan."
    },
    {
        key: "contactPhone",
        label: "Telepon / WhatsApp",
        kind: "text",
        group: "Footer & Kontak",
        default: ""
    },
    {
        key: "contactLink",
        label: "Tautan profesional (LinkedIn, dsb.)",
        kind: "url",
        group: "Footer & Kontak",
        default: ""
    },
    // Tema
    {
        key: "colorPrimary",
        label: "Biru langit (utama)",
        kind: "color",
        group: "Warna Tema",
        default: "#1b6fb5"
    },
    {
        key: "colorTeal",
        label: "Turquoise / teal",
        kind: "color",
        group: "Warna Tema",
        default: "#14a39a"
    },
    {
        key: "colorLeaf",
        label: "Hijau taman",
        kind: "color",
        group: "Warna Tema",
        default: "#46a964"
    },
    {
        key: "colorSun",
        label: "Kuning hangat (tombol utama)",
        kind: "color",
        group: "Warna Tema",
        default: "#fbbf24"
    },
    {
        key: "colorCoral",
        label: "Coral / peach (aksen)",
        kind: "color",
        group: "Warna Tema",
        default: "#ff8a6b"
    },
    // Visibilitas
    {
        key: "showHomeCycles",
        label: "Tampilkan kartu Siklus PPL di Beranda",
        kind: "toggle",
        group: "Visibilitas Bagian",
        default: "1"
    },
    {
        key: "showHomeExplore",
        label: "Tampilkan bagian Jelajahi UTS & UAS di Beranda",
        kind: "toggle",
        group: "Visibilitas Bagian",
        default: "1"
    },
    {
        key: "showHomeJourney",
        label: "Tampilkan Perjalanan Belajar di Beranda",
        kind: "toggle",
        group: "Visibilitas Bagian",
        default: "1"
    },
    {
        key: "showHomeVideos",
        label: "Tampilkan video di Beranda (bila ada)",
        kind: "toggle",
        group: "Visibilitas Bagian",
        default: "1"
    },
    {
        key: "showHomeClosing",
        label: "Tampilkan pesan penutup di Beranda",
        kind: "toggle",
        group: "Visibilitas Bagian",
        default: "1"
    },
    {
        key: "showContact",
        label: "Tampilkan informasi kontak di footer",
        kind: "toggle",
        group: "Visibilitas Bagian",
        default: "1"
    },
    {
        key: "showPrivacyNote",
        label: "Tampilkan catatan 'sebagian dokumen bersifat terbatas'",
        kind: "toggle",
        group: "Visibilitas Bagian",
        default: "1"
    },
    // Gambar halaman (dapat diganti pemilik dengan foto sendiri; kosong = pakai ilustrasi bawaan)
    {
        key: "imageHero",
        label: "Banner utama Beranda",
        kind: "image",
        group: "Gambar Halaman",
        default: "",
        help: "Kosongkan untuk memakai ilustrasi bawaan. Unggah foto Anda sendiri di Pengaturan → Berkas, lalu tempel URL /api/media/... di sini."
    },
    {
        key: "imageHomePhoto",
        label: "Foto di kartu perkenalan Beranda",
        kind: "image",
        group: "Gambar Halaman",
        default: ""
    },
    {
        key: "imageHomeJourney",
        label: "Gambar bagian Perjalanan Belajar (Beranda)",
        kind: "image",
        group: "Gambar Halaman",
        default: ""
    },
    {
        key: "imageUtsCard",
        label: "Gambar kartu UTS (Beranda)",
        kind: "image",
        group: "Gambar Halaman",
        default: ""
    },
    {
        key: "imageUasCard",
        label: "Gambar kartu UAS (Beranda)",
        kind: "image",
        group: "Gambar Halaman",
        default: ""
    },
    {
        key: "imageProfilHero",
        label: "Banner halaman Profil Diri",
        kind: "image",
        group: "Gambar Halaman",
        default: ""
    },
    {
        key: "imageUtsHero",
        label: "Banner halaman UTS",
        kind: "image",
        group: "Gambar Halaman",
        default: ""
    },
    {
        key: "imageUasHero",
        label: "Banner halaman UAS",
        kind: "image",
        group: "Gambar Halaman",
        default: ""
    },
    {
        key: "imagePenutupHero",
        label: "Banner halaman Penutup",
        kind: "image",
        group: "Teks Alternatif Gambar",
        default: ""
    }
];
const SETTING_ALT_FIELDS = [
    {
        key: "imageHeroAlt",
        label: "Teks alternatif — banner Beranda",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    },
    {
        key: "imageHomePhotoAlt",
        label: "Teks alternatif — foto di Beranda",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    },
    {
        key: "imageHomeJourneyAlt",
        label: "Teks alternatif — Perjalanan Belajar",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    },
    {
        key: "imageUtsCardAlt",
        label: "Teks alternatif — kartu UTS",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    },
    {
        key: "imageUasCardAlt",
        label: "Teks alternatif — kartu UAS",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    },
    {
        key: "imageProfilHeroAlt",
        label: "Teks alternatif — banner Profil Diri",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    },
    {
        key: "imageUtsHeroAlt",
        label: "Teks alternatif — banner UTS",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    },
    {
        key: "imageUasHeroAlt",
        label: "Teks alternatif — banner UAS",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    },
    {
        key: "imagePenutupHeroAlt",
        label: "Teks alternatif — banner Penutup",
        kind: "text",
        group: "Teks Alternatif Gambar",
        default: ""
    }
];
const SETTING_DEFAULTS = Object.fromEntries([
    ...SETTING_FIELDS,
    ...SETTING_ALT_FIELDS
].map((f)=>[
        f.key,
        f.default
    ]));
const SETTING_GROUPS = Array.from(new Set(SETTING_FIELDS.map((f)=>f.group)));
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
function formatBytes(n) {
    if (!Number.isFinite(n) || n <= 0) return "0 B";
    if (n < 1024) return `${n} B`;
    if (n < MB) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / MB).toFixed(1)} MB`;
}
function formatDate(iso) {
    try {
        return new Intl.DateTimeFormat("id-ID", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Jakarta"
        }).format(new Date(iso));
    } catch  {
        return iso;
    }
}
}),
"[project]/src/lib/data.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "countsByType",
    ()=>countsByType,
    "createEntry",
    ()=>createEntry,
    "dashboardStats",
    ()=>dashboardStats,
    "deleteEntry",
    ()=>deleteEntry,
    "getCycleBundle",
    ()=>getCycleBundle,
    "getEntry",
    ()=>getEntry,
    "getPublicEntry",
    ()=>getPublicEntry,
    "getSettings",
    ()=>getSettings,
    "listEntries",
    ()=>listEntries,
    "listPublic",
    ()=>listPublic,
    "reorderEntries",
    ()=>reorderEntries,
    "saveSettings",
    ()=>saveSettings,
    "searchPublic",
    ()=>searchPublic,
    "syncMediaAccess",
    ()=>syncMediaAccess,
    "updateEntry",
    ()=>updateEntry
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/bootstrap.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-rsc] (ecmascript)");
;
;
;
;
;
/* ------------------------------------------------------------------ */ /* Pengaturan                                                          */ /* ------------------------------------------------------------------ */ async function loadSettings() {
    try {
        if (!process.env.DATABASE_URL) return {
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SETTING_DEFAULTS"]
        };
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
        const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("SELECT key, value FROM settings");
        const out = {
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SETTING_DEFAULTS"]
        };
        for (const r of rows)if (r.key in __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SETTING_DEFAULTS"]) out[r.key] = r.value;
        return out;
    } catch (e) {
        console.error("[settings] gagal memuat, memakai nilai bawaan:", e);
        return {
            ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SETTING_DEFAULTS"]
        };
    }
}
const getSettings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cache"])(loadSettings);
async function saveSettings(patch) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["transaction"])(async (tx)=>{
        for (const [key, value] of Object.entries(patch)){
            if (!(key in __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SETTING_DEFAULTS"]) || typeof value !== "string") continue;
            await tx.query(`INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`, [
                key,
                value
            ]);
        }
    });
    await syncMediaAccess();
    return loadSettings();
}
/* ------------------------------------------------------------------ */ /* Entri                                                               */ /* ------------------------------------------------------------------ */ function mapRow(r) {
    return {
        id: r.id,
        type: r.type,
        title: r.title,
        summary: r.summary ?? "",
        page: r.page,
        submenu: r.submenu ?? null,
        cycle: r.cycle ?? null,
        productId: r.product_id ?? r.productId ?? null,
        status: r.status === "draft" ? "draft" : "published",
        access: r.access === "private" ? "private" : "public",
        sortOrder: r.sort_order ?? r.sortOrder ?? 0,
        data: typeof r.data === "string" ? JSON.parse(r.data) : r.data ?? {},
        createdAt: (r.created_at ? new Date(r.created_at) : new Date()).toISOString(),
        updatedAt: (r.updated_at ? new Date(r.updated_at) : new Date()).toISOString()
    };
}
function buildWhere(f, startIndex = 1) {
    const conditions = [];
    const params = [];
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
        const like = `%${f.q.replace(/[\\%_]/g, (m)=>`\\${m}`)}%`;
        conditions.push(`(title ILIKE $${idx} OR summary ILIKE $${idx} OR data::text ILIKE $${idx})`);
        params.push(like);
        idx++;
    }
    return {
        conditions,
        params
    };
}
async function listEntries(f = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const { conditions, params } = buildWhere(f);
    const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])(`SELECT * FROM entries ${where} ORDER BY sort_order ASC, id ASC`, params);
    return rows.map(mapRow);
}
async function listPublic(f = {}, viewerIsAdmin = false) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const { conditions, params } = buildWhere(f);
    conditions.push("status = 'published'");
    if (!viewerIsAdmin) {
        conditions.push("access = 'public'");
    }
    const where = "WHERE " + conditions.join(" AND ");
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])(`SELECT * FROM entries ${where} ORDER BY sort_order ASC, id ASC`, params);
    return rows.map(mapRow);
}
async function getEntry(id) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("SELECT * FROM entries WHERE id = $1 LIMIT 1", [
        id
    ]);
    return rows[0] ? mapRow(rows[0]) : null;
}
async function getPublicEntry(id, viewerIsAdmin) {
    const e = await getEntry(id);
    if (!e || e.status !== "published") return null;
    if (e.access !== "public" && !viewerIsAdmin) return null;
    return e;
}
async function countsByType() {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])(`SELECT
      type,
      count(*)::int as total,
      count(*) filter (where status = 'published')::int as published,
      count(*) filter (where status = 'draft')::int as draft,
      count(*) filter (where access = 'private')::int as priv
     FROM entries
     GROUP BY type`);
    const out = {};
    for (const r of rows)out[r.type] = {
        total: r.total,
        published: r.published,
        draft: r.draft,
        private: r.priv
    };
    return out;
}
async function selectedProductRow(client, cycle) {
    const res = await client.query(`SELECT * FROM entries
     WHERE type = 'produk' AND cycle = $1 AND status = 'published' AND data->>'terpilih' = 'ya'
     ORDER BY sort_order ASC, id ASC
     LIMIT 1`, [
        cycle
    ]);
    return res.rows[0] ?? null;
}
async function resolveProduct(client, w) {
    const def = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["CONTENT_TYPES"][w.type];
    if (!def.linksProduct) return null;
    if (w.productId !== null) {
        const res = await client.query("SELECT * FROM entries WHERE id = $1 LIMIT 1", [
            w.productId
        ]);
        const p = res.rows[0];
        if (!p || p.type !== "produk") throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["HttpError"](400, "Produk terpilih yang dikaitkan tidak ditemukan.");
        if (w.cycle !== null && p.cycle !== w.cycle) {
            throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["HttpError"](400, `Produk yang dikaitkan berasal dari Siklus ${p.cycle}, bukan Siklus ${w.cycle}.`);
        }
        return p.id;
    }
    if (def.cycle === "required" && w.cycle !== null) {
        return (await selectedProductRow(client, w.cycle))?.id ?? null;
    }
    return null;
}
/** Menjaga satu produk terpilih per siklus + mengaitkan entri yatim ke produk terpilih baru. */ async function afterProductSaved(client, saved) {
    if (saved.type !== "produk" || saved.cycle === null) return;
    const data = typeof saved.data === "string" ? JSON.parse(saved.data) : saved.data;
    if (data?.terpilih !== "ya") return;
    await client.query(`UPDATE entries
     SET data = jsonb_set(data, '{terpilih}', '"tidak"'), updated_at = now()
     WHERE type = 'produk' AND cycle = $1 AND id <> $2 AND data->>'terpilih' = 'ya'`, [
        saved.cycle,
        saved.id
    ]);
    await client.query(`UPDATE entries
     SET product_id = $1
     WHERE cycle = $2 AND product_id IS NULL AND type NOT IN ('produk', 'siklus', 'video')`, [
        saved.id,
        saved.cycle
    ]);
}
async function createEntry(w) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const row = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["transaction"])(async (tx)=>{
        const productId = await resolveProduct(tx, w);
        let sortOrder = w.sortOrder;
        if (sortOrder === undefined) {
            const mRes = await tx.query("SELECT coalesce(max(sort_order), 0)::int as m FROM entries");
            sortOrder = (mRes.rows[0]?.m ?? 0) + 10;
        }
        const res = await tx.query(`INSERT INTO entries (type, title, summary, page, submenu, cycle, product_id, status, access, sort_order, data)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`, [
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
            JSON.stringify(w.data)
        ]);
        const r = res.rows[0];
        await afterProductSaved(tx, r);
        return r;
    });
    await syncMediaAccess();
    return mapRow(row);
}
async function updateEntry(id, w) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const row = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["transaction"])(async (tx)=>{
        const productId = await resolveProduct(tx, w);
        if (productId === id) throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["HttpError"](400, "Entri tidak dapat dikaitkan dengan dirinya sendiri.");
        let res;
        if (w.sortOrder !== undefined) {
            res = await tx.query(`UPDATE entries
         SET title = $1, summary = $2, page = $3, submenu = $4, cycle = $5,
             product_id = $6, status = $7, access = $8, sort_order = $9, data = $10, updated_at = now()
         WHERE id = $11
         RETURNING *`, [
                w.title,
                w.summary,
                w.page,
                w.submenu,
                w.cycle,
                productId,
                w.status,
                w.access,
                w.sortOrder,
                JSON.stringify(w.data),
                id
            ]);
        } else {
            res = await tx.query(`UPDATE entries
         SET title = $1, summary = $2, page = $3, submenu = $4, cycle = $5,
             product_id = $6, status = $7, access = $8, data = $9, updated_at = now()
         WHERE id = $10
         RETURNING *`, [
                w.title,
                w.summary,
                w.page,
                w.submenu,
                w.cycle,
                productId,
                w.status,
                w.access,
                JSON.stringify(w.data),
                id
            ]);
        }
        const r = res.rows[0];
        if (!r) throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["HttpError"](404, "Entri tidak ditemukan.");
        await afterProductSaved(tx, r);
        return r;
    });
    await syncMediaAccess();
    return mapRow(row);
}
async function deleteEntry(id) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("DELETE FROM entries WHERE id = $1 RETURNING *", [
        id
    ]);
    const r = rows[0];
    if (!r) throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["HttpError"](404, "Entri tidak ditemukan.");
    await syncMediaAccess();
    return mapRow(r);
}
async function reorderEntries(ids) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["transaction"])(async (tx)=>{
        for (const [i, id] of ids.entries()){
            await tx.query("UPDATE entries SET sort_order = $1, updated_at = now() WHERE id = $2", [
                (i + 1) * 10,
                id
            ]);
        }
    });
}
async function getCycleBundle(cycle, viewerIsAdmin) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const all = await listPublic({
        cycle
    }, viewerIsAdmin);
    const product = all.find((e)=>e.type === "produk" && e.data.terpilih === "ya") ?? null;
    const bySubmenu = {};
    if (!product) return {
        cycle,
        product: null,
        bySubmenu
    };
    for (const e of all){
        if (e.type === "produk" || e.type === "siklus") continue;
        const belongs = e.productId === product.id || e.type === "video" && e.productId === null;
        if (!belongs) continue;
        const key = e.submenu ?? "media";
        (bySubmenu[key] ??= []).push(e);
    }
    return {
        cycle,
        product,
        bySubmenu
    };
}
async function searchPublic(q, viewerIsAdmin) {
    const term = q.trim().slice(0, 100);
    if (term.length < 2) return [];
    return (await listPublic({
        q: term
    }, viewerIsAdmin)).slice(0, 60);
}
async function dashboardStats() {
    const all = await listEntries();
    const byType = await countsByType();
    const complete = all.filter((e)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["entryCompleteness"])(e).complete).length;
    const cycles = [
        1,
        2,
        3,
        4
    ].map((cycle)=>{
        const inCycle = all.filter((e)=>e.cycle === cycle);
        const product = inCycle.find((e)=>e.type === "produk" && e.data.terpilih === "ya" && e.status === "published") ?? inCycle.find((e)=>e.type === "produk" && e.data.terpilih === "ya") ?? null;
        const page = cycle === 1 ? "uts" : "uas";
        const counts = {};
        for (const s of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SUBMENUS"][page]){
            const list = inCycle.filter((e)=>(e.submenu ?? "media") === s.key && e.type !== "siklus" && (e.type === "produk" ? e.id === product?.id : product ? e.productId === product.id || e.type === "video" : false));
            counts[s.key] = {
                total: list.length,
                published: list.filter((e)=>e.status === "published").length
            };
        }
        return {
            cycle,
            product,
            counts
        };
    });
    const recent = [
        ...all
    ].sort((a, b)=>b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);
    return {
        total: all.length,
        published: all.filter((e)=>e.status === "published").length,
        draft: all.filter((e)=>e.status === "draft").length,
        priv: all.filter((e)=>e.access === "private").length,
        complete,
        incomplete: all.length - complete,
        byType,
        recent,
        cycles,
        incompleteList: all.filter((e)=>!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["entryCompleteness"])(e).complete).slice(0, 8)
    };
}
/* ------------------------------------------------------------------ */ /* Sinkronisasi akses berkas                                           */ /* ------------------------------------------------------------------ */ const MEDIA_REF_RE = /\/api\/media\/([a-z0-9][a-z0-9._-]{0,160})/g;
async function syncMediaAccess() {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$bootstrap$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureReady"])();
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("SELECT status, access, data FROM entries");
    const setRows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("SELECT key, value FROM settings");
    const names = new Set();
    const collect = (text)=>{
        for (const m of text.matchAll(MEDIA_REF_RE))names.add(m[1]);
    };
    for (const r of rows)if (r.status === "published" && r.access === "public") collect(JSON.stringify(r.data));
    for (const s of setRows)if (!s.key.startsWith("_")) collect(s.value);
    const list = [
        ...names
    ];
    if (list.length > 0) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("UPDATE media SET access = 'public' WHERE name = ANY($1::text[]) AND access <> 'public'", [
            list
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("UPDATE media SET access = 'private' WHERE NOT (name = ANY($1::text[])) AND access <> 'private'", [
            list
        ]);
    } else {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("UPDATE media SET access = 'private' WHERE access <> 'private'");
    }
}
}),
"[project]/src/app/layout.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RootLayout,
    "dynamic",
    ()=>dynamic,
    "generateMetadata",
    ()=>generateMetadata,
    "viewport",
    ()=>viewport
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/data.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-rsc] (ecmascript)");
;
;
;
;
const dynamic = "force-dynamic";
const viewport = {
    themeColor: "#1b6fb5",
    width: "device-width",
    initialScale: 1
};
async function generateMetadata() {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    return {
        title: {
            default: `${s.siteName} — ${s.siteSubtitle}`,
            template: `%s | ${s.siteName}`
        },
        description: s.heroSubtitle,
        applicationName: s.siteName,
        authors: [
            {
                name: s.ownerName
            }
        ]
    };
}
/** Menyusun override token warna dari pengaturan. Hanya nilai heksadesimal tervalidasi yang dipakai. */ function themeCss(s) {
    const map = [
        [
            "--brand",
            "colorPrimary"
        ],
        [
            "--aqua",
            "colorTeal"
        ],
        [
            "--leaf",
            "colorLeaf"
        ],
        [
            "--sun",
            "colorSun"
        ],
        [
            "--coral",
            "colorCoral"
        ]
    ];
    const decl = map.filter(([, k])=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["HEX_RE"].test(s[k] ?? "")).map(([v, k])=>`${v}:${s[k]};`).join("");
    return decl ? `:root{${decl}}` : "";
}
async function RootLayout({ children }) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const css = themeCss(s);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("html", {
        lang: "id",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("head", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("link", {
                        rel: "preconnect",
                        href: "https://fonts.googleapis.com"
                    }, void 0, false, {
                        fileName: "[project]/src/app/layout.tsx",
                        lineNumber: 43,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("link", {
                        rel: "preconnect",
                        href: "https://fonts.gstatic.com",
                        crossOrigin: "anonymous"
                    }, void 0, false, {
                        fileName: "[project]/src/app/layout.tsx",
                        lineNumber: 44,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("link", {
                        rel: "stylesheet",
                        href: "https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Poppins:wght@400;500;600;700&display=swap"
                    }, void 0, false, {
                        fileName: "[project]/src/app/layout.tsx",
                        lineNumber: 45,
                        columnNumber: 9
                    }, this),
                    css ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("style", {
                        dangerouslySetInnerHTML: {
                            __html: css
                        }
                    }, void 0, false, {
                        fileName: "[project]/src/app/layout.tsx",
                        lineNumber: 49,
                        columnNumber: 16
                    }, this) : null
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/layout.tsx",
                lineNumber: 42,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("body", {
                className: "min-h-screen antialiased",
                children: children
            }, void 0, false, {
                fileName: "[project]/src/app/layout.tsx",
                lineNumber: 51,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/layout.tsx",
        lineNumber: 41,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/app/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/layout.tsx [app-rsc] (ecmascript)"));
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0v4lpzy._.js.map