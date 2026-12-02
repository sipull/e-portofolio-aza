module.exports = [
"[project]/src/lib/seed.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SEED_ENTRIES",
    ()=>SEED_ENTRIES,
    "runSeed",
    ()=>runSeed
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/types.ts [app-rsc] (ecmascript)");
;
;
const SIKLUS_SUMMARY = {
    1: "Siklus pertama praktik pembelajaran di PPL. Dari tiga pembelajaran yang dirancang, satu produk terbaik dipilih dan ditampilkan pada halaman UTS.",
    2: "Siklus kedua praktik pembelajaran di PPL. Satu produk terbaik dari siklus ini ditampilkan pada halaman UAS.",
    3: "Siklus ketiga praktik pembelajaran di PPL. Satu produk terbaik dari siklus ini ditampilkan pada halaman UAS.",
    4: "Siklus keempat praktik pembelajaran di PPL. Satu produk terbaik dari siklus ini ditampilkan pada halaman UAS."
};
const SEED_ENTRIES = [
    // --- Beranda: kartu Siklus PPL (jumlah kartu mengikuti jumlah entri ini) ---
    ...[
        1,
        2,
        3,
        4
    ].map((n)=>({
            type: "siklus",
            title: `Siklus ${n}`,
            summary: SIKLUS_SUMMARY[n],
            page: "beranda",
            submenu: "siklus",
            cycle: n,
            data: {
                fokus: ""
            }
        })),
    // --- Beranda: perjalanan belajar ---
    {
        type: "perjalanan",
        title: "Memulai PPG Prajabatan",
        summary: "Mengikuti Program Pendidikan Profesi Guru (PPG) Prajabatan bidang PGSD di Universitas Trunodjoyo Madura.",
        page: "beranda",
        submenu: "perjalanan"
    },
    {
        type: "perjalanan",
        title: "Praktik Pengalaman Lapangan",
        summary: "Menjalani PPL di UPTD SDN Banyuajuh 2 melalui empat siklus pembelajaran.",
        page: "beranda",
        submenu: "perjalanan"
    },
    {
        type: "perjalanan",
        title: "UTS: Produk Terbaik Siklus 1",
        summary: "Satu produk pembelajaran terbaik dipilih dari tiga pembelajaran pada Siklus 1.",
        page: "beranda",
        submenu: "perjalanan"
    },
    {
        type: "perjalanan",
        title: "UAS: Siklus 2, 3, dan 4",
        summary: "Tiga produk terbaik, satu dari setiap siklus, disajikan bersama refleksi dan pengembangan kompetensi.",
        page: "beranda",
        submenu: "perjalanan"
    },
    // --- Produk terpilih: placeholder (belum dilengkapi) ---
    ...[
        1,
        2,
        3,
        4
    ].map((n)=>({
            type: "produk",
            title: `Produk Pembelajaran Terpilih Siklus ${n}`,
            summary: "",
            page: n === 1 ? "uts" : "uas",
            submenu: "identitas",
            cycle: n,
            data: {
                terpilih: "ya"
            }
        })),
    // --- Profil: hanya identitas yang sudah dikonfirmasi ---
    {
        type: "profil",
        title: "Identitas",
        page: "profil",
        submenu: "identitas",
        data: {
            isi: [
                "- **Nama:** Fatimah Azzahra’",
                "- **Program:** PPG Prajabatan",
                "- **Bidang studi:** Pendidikan Guru Sekolah Dasar (PGSD)",
                "- **Perguruan tinggi:** Universitas Trunodjoyo Madura",
                "- **Tempat PPL:** UPTD SDN Banyuajuh 2"
            ].join("\n")
        }
    },
    // --- Penutup: teks templat netral (tanpa pengalaman pribadi/kutipan); silakan ubah dari admin ---
    {
        type: "penutup",
        title: "Harapan dan Doa",
        page: "penutup",
        submenu: "harapan",
        data: {
            isi: "Semoga setiap langkah belajar dalam perjalanan ini membawa kebermanfaatan bagi murid, rekan sejawat, dan lingkungan sekolah, serta dimudahkan dan diberkahi."
        }
    },
    {
        type: "penutup",
        title: "Ucapan Terima Kasih",
        page: "penutup",
        submenu: "terimakasih",
        data: {
            isi: "Rasa syukur dan terima kasih kepada semua pihak yang telah mendampingi perjalanan PPG ini."
        }
    },
    {
        type: "penutup",
        title: "Refleksi Perjalanan",
        page: "penutup",
        submenu: "refleksi",
        data: {
            isi: ""
        }
    },
    {
        type: "penutup",
        title: "Komitmen Pengembangan Diri",
        page: "penutup",
        submenu: "komitmen",
        data: {
            isi: "Berkomitmen untuk terus belajar, merefleksikan praktik, dan menghadirkan pembelajaran yang bermakna bagi murid sekolah dasar."
        }
    },
    {
        type: "penutup",
        title: "Pesan Akhir",
        page: "penutup",
        submenu: "pesan",
        data: {
            isi: "Terima kasih telah mengunjungi e-portofolio ini. Semoga jejak belajar di sini bermanfaat bagi pembaca."
        }
    }
];
const SEED_MARKER = "_seeded";
async function runSeed() {
    const marker = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("SELECT key FROM settings WHERE key = $1", [
        SEED_MARKER
    ]);
    if (marker.length > 0) return;
    const countRows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("SELECT count(*)::int as n FROM entries");
    const n = countRows[0]?.n ?? 0;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["transaction"])(async (tx)=>{
        if (n === 0) {
            for (const [i, s] of SEED_ENTRIES.entries()){
                const def = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["CONTENT_TYPES"][s.type];
                await tx.query(`INSERT INTO entries (type, title, summary, page, submenu, cycle, status, access, sort_order, data)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`, [
                    s.type,
                    s.title,
                    s.summary ?? "",
                    s.page,
                    s.submenu,
                    s.cycle ?? null,
                    s.status ?? "published",
                    s.access ?? "public",
                    (i + 1) * 10,
                    JSON.stringify({
                        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["emptyData"])(def),
                        ...s.data ?? {}
                    })
                ]);
            }
            for (const [key, value] of Object.entries(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SETTING_DEFAULTS"])){
                await tx.query("INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT DO NOTHING", [
                    key,
                    value
                ]);
            }
        }
        await tx.query("INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT DO NOTHING", [
            SEED_MARKER,
            "1"
        ]);
    });
}
}),
];

//# sourceMappingURL=src_lib_seed_ts_0~x8hsd._.js.map