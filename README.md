# E-Portofolio Fatimah Azzahra’ — *Jejak Belajar, Tumbuh, dan Mengabdi*

Website e-portofolio PPG Prajabatan (PGSD, Universitas Trunodjoyo Madura, PPL di UPTD SDN Banyuajuh 2) dengan
**halaman publik**, **panel admin**, **database PostgreSQL persisten**, dan seluruh konten yang dapat dikelola tanpa mengubah kode.

- Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Drizzle ORM · PostgreSQL
- Tanpa dependensi tambahan di luar starter (autentikasi, hashing, upload, backup ditulis dengan modul bawaan Node.js)

---

## 1. Menjalankan proyek

Persyaratan: Node.js ≥ 20, PostgreSQL ≥ 14.

```bash
npm install
cp .env.example .env        # lalu isi DATABASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD
npm run dev                 # pengembangan  → http://localhost:3000
# atau produksi:
npm run build && npm start
```

Tabel, data awal, dan akun admin awal dibuat **otomatis** pada akses database pertama (`src/db/bootstrap.ts`, idempotent dan aman
dijalankan paralel). Anda juga boleh menerapkan skema secara manual: `npx drizzle-kit push` (skema ada di `src/db/schema.ts`).

Halaman kesehatan: `GET /api/health` → `{"ok":true}`.

### Variabel lingkungan

| Variabel | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | ya | Koneksi PostgreSQL. |
| `ADMIN_USERNAME` | tidak | Nama pengguna admin awal (bawaan `admin`; di instalasi ini: `fazara`). |
| `ADMIN_PASSWORD` | disarankan | Kata sandi admin awal (min. 8 karakter). **Hindari `#` dan spasi** pada berkas `.env`: `#` memulai komentar sehingga nilai terpotong saat dibaca. Bila kosong dipakai kata sandi sementara `ganti-password-ini` dan admin **wajib** menggantinya. |
| `ADMIN_FORCE_RESET` | tidak | `1` = setel ulang kata sandi admin ke `ADMIN_PASSWORD` saat server dijalankan (pemulihan akses; hapus setelah dipakai). |
| `COOKIE_SAMESITE` | tidak | `lax`/`strict`/`none`. Bawaan: `none` + `Secure` pada HTTPS, `lax` pada HTTP/localhost. |
| `FORCE_SECURE_COOKIES` | tidak | `1` = selalu beri flag `Secure` pada cookie sesi. Set bila aplikasi berada di belakang proxy HTTPS yang tidak meneruskan `X-Forwarded-Proto`. |

Seluruh variabel hanya dibaca di server; tidak ada yang diekspos ke browser.

---

## 2. Akses admin

1. Buka **`/admin`** → form login (jika belum masuk). Tidak ada tautan admin di menu utama; hanya tautan kecil "Masuk admin" di footer.
2. Akun awal dibuat dari `ADMIN_USERNAME` / `ADMIN_PASSWORD` **hanya bila belum ada admin** di database. Kata sandi disimpan sebagai hash **scrypt** bergaram.
3. Setelah masuk, ganti kata sandi di **Pengaturan → Ganti Kata Sandi** (min. 10 karakter). Mengganti kata sandi mengakhiri semua sesi lain.
4. **Logout**: tombol *Keluar* di bagian atas panel — menghapus sesi di database dan cookie.

### Menyetel/mengganti akun admin dari terminal

Skrip `scripts/set-admin.ts` mengubah username + kata sandi admin secara aman. Kata sandi dibaca dari **environment** atau
input interaktif tanpa echo — **tidak pernah** ditulis di source code, argumen baris perintah, atau log:

```bash
# interaktif (tidak menampilkan karakter yang diketik)
npx tsx scripts/set-admin.ts --username fazara

# non-interaktif: secret hanya dari environment
ADMIN_USERNAME=fazara ADMIN_PASSWORD='...' npx tsx scripts/set-admin.ts
```

Yang tersimpan di database tetap **hash scrypt**; skrip memverifikasi ulang kredensial setelah menulis. Jalankan skrip ini bila
`ADMIN_PASSWORD` berubah atau username perlu diselaraskan.

**Catatan dotenv:** pada berkas `.env`, karakter `#` memulai komentar. Jika kata sandi mengandung `#`, nilainya terpotong saat dibaca.
Gunakan huruf, angka, dan karakter `_-@%+=~`, atau simpan secret di environment platform.

Keamanan sesi:
- Token acak 256-bit pada cookie `ep_session` (**HttpOnly**); di database hanya tersimpan **hash SHA-256**-nya. Masa berlaku 7 hari.
- Deteksi HTTPS memakai urutan: `X-Forwarded-Proto` → `Forwarded: proto=https` → URL request → `FORCE_SECURE_COOKIES=1`.
  Sebagian proxy platform tidak meneruskan header protokol. Untuk itu, cookie ditandai `Secure` bila request sudah membawa cookie sesi
  (tanda peramban menerimanya lewat HTTPS) atau bila `FORCE_SECURE_COOKIES=1` disetel. Flag `Secure` sendiri aman: browser hanya
  mengirimnya lewat koneksi HTTPS, sehingga login tetap berfungsi di HTTP lokal.
- Hasil pada HTTPS: `Secure; HttpOnly; SameSite=None; Partitioned`. Pada HTTP lokal: `HttpOnly; SameSite=Lax`.
- Seluruh API admin memanggil `requireAdmin()` (sesi + pemeriksaan asal permintaan/CSRF). Seluruh halaman admin memanggil `requireAdminPage()` dan mengalihkan ke `/admin` bila tidak ada sesi.
- Pembatas percobaan login: 8 kali gagal / 10 menit per IP (per proses server).

---

## 3. Mengelola konten

Menu admin: **Dashboard**, **Kelola Konten**, **Tambah Konten**, **Berkas**, **Pengaturan**, **Backup & Pemulihan**.

Satu definisi jenis konten (`CONTENT_TYPES` di `src/lib/types.ts`) menjadi sumber kebenaran untuk form admin, validasi API, renderer publik, dashboard, dan backup.

| Jenis | Tampil di | Field utama |
|---|---|---|
| Identitas Produk (`produk`) | UTS/UAS › Identitas | judul, deskripsi, status terpilih, kelas, fase, mata pelajaran, topik, model, pendekatan, tujuan, sampul |
| Dokumen Rancangan | UTS/UAS › Rancangan | deskripsi, versi, berkas dokumen, tautan, lampiran |
| Materi Pembelajaran | UTS/UAS › Materi | ringkasan, isi (teks kaya), gambar, lampiran |
| Media Pembelajaran | UTS/UAS › Media | nama, deskripsi, gambar, tautan, lampiran |
| Instrumen Asesmen | UTS/UAS › Asesmen | jenis, deskripsi, instrumen, rubrik, lampiran |
| Refleksi | UTS/UAS › Refleksi | konteks, pengalaman, yang berhasil, tantangan, pembelajaran, rencana perbaikan, pengembangan kompetensi, lampiran |
| Profil Diri | Profil › 9 bagian | label, isi, gambar |
| Penutup | Penutup › 5 bagian | judul, isi, gambar |
| Siklus PPL | Beranda (kartu) | judul, ringkasan, fokus, nomor siklus |
| Perjalanan Belajar | Beranda (linimasa) | judul, uraian, periode |
| Video | halaman/submenu mana pun | judul, deskripsi, tautan, berkas MP4, sampul |

Operasi: **tambah, lihat, ubah, hapus (dengan konfirmasi), atur urutan (tombol ▲▼), terbit/draf cepat**, serta *Batalkan perubahan* pada form
(peringatan juga muncul bila meninggalkan halaman dengan perubahan belum tersimpan). Semua operasi menulis ke PostgreSQL.

Teks kaya mendukung `**tebal**`, `*miring*`, `## judul`, daftar (`- `, `1. `), kutipan (`> `), tautan `[teks](https://…)`, dan tabel sederhana (`| a | b |`).
Dirender sebagai elemen React (tanpa HTML mentah) sehingga aman dari XSS.

### Status publikasi & akses
- **Status**: *Terbit* atau *Draf* (draf tidak tampil di publik).
- **Akses**: *Publik* atau *Terbatas*. Entri terbatas disaring **di server (SQL)** dan tidak muncul di halaman publik, `/api/entries`, pencarian, maupun tautan berkas.
  Admin yang sedang login melihatnya dengan lencana "Terbatas (hanya admin)". Pengunjung mendapat 404 yang sama untuk entri yang tidak ada/draf/terbatas.

### Mengelola UTS dan UAS
- **UTS = Siklus 1** (satu produk terpilih). **UAS = Siklus 2, 3, 4** (satu produk terpilih per siklus).
- Aplikasi dibuat dengan **satu entri `produk` placeholder per siklus** (siklus 1–4). Buka **Dashboard → Ringkasan UTS/UAS → Ubah identitas** dan lengkapi.
- Setiap konten (rancangan, materi, media, asesmen, refleksi) dipilihkan **siklus**-nya; otomatis dikaitkan ke *produk terpilih pada siklus itu*
  (dapat diubah pada field *Dikaitkan dengan produk terpilih*). Halaman publik hanya menampilkan konten yang terkait ke produk terpilih siklus tersebut,
  sehingga enam submenu selalu konsisten.
- Hanya satu produk bertanda **terpilih** per siklus. Untuk Siklus 1 Anda boleh membuat tiga kandidat dan menandai satu sebagai terpilih; menandai produk lain otomatis menurunkan yang lama.
  Konten tetap terkait ke produk tempat ia dibuat; untuk memindahkannya ubah field kaitan produk.
- Halaman publik: `/uts?menu=materi` dan `/uas?menu=materi&siklus=3`. Memilih siklus mempertahankan submenu, dan memilih submenu mempertahankan siklus — satu halaman, bukan tiga salinan.

### Kelengkapan & data kosong
Field `required` pada definisi tipe dipakai untuk status **Lengkap / Belum lengkap** di dashboard (tidak memblokir penyimpanan).
Field kosong tampil sebagai **"Belum dilengkapi"** atau disembunyikan; tidak pernah diisi data rekaan.

---

## 4. Berkas, foto profil, dan video

- **Jenis**: PDF, DOCX, XLSX, PPTX, JPG/JPEG, PNG, WEBP, MP4. **Batas**: gambar 10 MB, PDF/DOCX/XLSX 25 MB, PPTX 40 MB, MP4 60 MB.
- Validasi **di server**: ekstensi daftar-putih, ukuran, nama berkas dibersihkan, dan **isi berkas diperiksa (magic bytes)**; mime tidak dipercaya dari klien.
  Nama tersimpan acak & unik (`<waktu>-<acak>-<nama>.ext`). Tidak ada path file di disk, sehingga path traversal tidak relevan.
- **Penyimpanan**: isi berkas disimpan di **PostgreSQL (`bytea`, tabel `media`)** — tahan terhadap platform dengan disk ephemeral dan ikut tercadangkan bersama database.
- **Akses berkas diatur otomatis**: berkas **publik** hanya bila dirujuk oleh entri *Terbit + Publik* atau pengaturan situs (mis. foto profil); selain itu **privat**
  (hanya admin). Akses disinkronkan setiap kali entri/pengaturan disimpan atau backup dipulihkan. Layanan: `GET /api/media/<nama>` (mendukung Range untuk video, `?download=1` untuk unduh).
- Berkas yang tidak dapat dipratinjau (DOCX/XLSX/PPTX) menampilkan tombol **Unduh**; PDF punya **Pratinjau** inline + Buka/Unduh; gambar memakai **lightbox**.
- **Foto profil**: *Pengaturan → Identitas Pemilik → Foto profil*. Bila kosong, tampil placeholder ilustratif netral.
- **Mengganti ilustrasi dengan foto Anda sendiri**: *Pengaturan → Gambar Halaman*. Ada 9 kolom: banner Beranda, foto kartu perkenalan,
  gambar Perjalanan Belajar, kartu UTS, kartu UAS, banner Profil Diri, banner UTS, banner UAS, banner Penutup.
  Unggah foto pada kolom yang diinginkan (atau lewat menu *Berkas*), isi teks alternatifnya, lalu **Simpan pengaturan**.
  Foto tersebut langsung dipakai di halaman publik dan otomatis menjadi **publik** (dapat dilihat pengunjung).
  Kolom yang dikosongkan kembali memakai ilustrasi bawaan. Teks alternatif disimpan terpisah per gambar agar tetap ramah pembaca layar.
- **Video**: tambahkan entri jenis *Video* (tautan YouTube/Vimeo/Google Drive/URL `.mp4` dan/atau unggah MP4) pada halaman/submenu mana pun. Tautan diubah menjadi
  embed hanya untuk host daftar-putih. Bila belum ada video, bagiannya disembunyikan. Video besar lebih baik memakai tautan.

---

## 5. Backup & pemulihan

**Admin → Backup & Pemulihan**
- **Ekspor**: JSON berisi pengaturan, seluruh entri (termasuk draf & terbatas), dan berkas. Pilihan *dengan isi berkas* (base64) atau *tanpa isi berkas*. Akun admin tidak ikut.
- **Impor**: pilih berkas `.json` → server **memvalidasi** (format, versi, tiap entri sesuai `CONTENT_TYPES`, nama/tipe/isi berkas) dan menampilkan ringkasan + peringatan →
  centang persetujuan → dialog konfirmasi → pemulihan **dalam satu transaksi** (bila gagal, data lama tidak berubah). Pemulihan **mengganti** seluruh entri dan pengaturan;
  berkas diganti hanya bila backup menyertakan isinya. Kesalahan ditampilkan dengan pesan jelas.
- API: `GET /api/backup[?files=0]`, `POST /api/restore[?dryRun=1]` (body `{backup, confirm:true}`), batas 150 MB.

Karena berkas ada di database, **satu `pg_dump` mencadangkan konten + berkas sekaligus**:
```bash
pg_dump "$DATABASE_URL" -Fc -f backup.dump      # cadangkan
pg_restore -d "$DATABASE_URL" --clean backup.dump   # pulihkan
```
Backup JSON bersifat portabel antar-instalasi; `pg_dump` mencakup juga akun admin & sesi.

---

## 6. Arsitektur

```
src/
  db/            schema.ts (settings, entries, media, admin_users, admin_sessions), init.ts (SQL idempotent), bootstrap.ts, index.ts
  lib/
    types.ts     CONTENT_TYPES / FieldDef / TypeDef, halaman & submenu, SETTING_FIELDS (sumber kebenaran)
    validate.ts  validasi & normalisasi entri/pengaturan berdasarkan types.ts
    data.ts      getSettings, saveSettings, listEntries, getEntry, listPublic, countsByType, create/update/delete/reorder, getCycleBundle, dashboardStats
    media.ts     upload tervalidasi, baca/hapus berkas   backup.ts  ekspor/validasi/pemulihan
    auth.ts · password.ts · api.ts · errors.ts · seed.ts
  app/
    (site)/      Beranda, profil, uts, uas, penutup, cari  (+ layout header/footer)
    admin/       login+dashboard (/admin), konten, konten/baru, konten/[id], pengaturan, backup, berkas
    api/         auth/{login,logout,session,password}, entries(+[id],reorder), settings, upload, media/[name], backup, restore, health
  components/
    site/        SiteHeader/Footer, PageHero, SectionHead, EmptyState, Reveal, RichText, ImageGallery (lightbox), FileList, PdfPreview, VideoEmbed, EntryView, Workspace (tab submenu & siklus)
    admin/       AdminShell/Nav, LoginForm, EntryForm (dinamis), EntryTable, FileField, SettingsForm, BackupPanel, MediaManager, ui
scripts/e2e.sh   uji alur nyata terhadap server yang berjalan
```

**Desain**: token warna di `src/app/globals.css` (`--brand`, `--aqua`, `--leaf`, `--sun`, `--coral`, krem/putih). Lima warna dapat diubah dari *Pengaturan → Warna Tema*;
turunan tint dihitung otomatis (`color-mix`). Ilustrasi ada di `public/images/`. Animasi ringan menghormati `prefers-reduced-motion`.

---

## 7. Prinsip pengelolaan konten

1. Hanya data yang dikonfirmasi pemilik yang ditampilkan. Seed hanya memuat identitas/program/perguruan tinggi/tempat PPL dan struktur UTS/UAS dari brief.
2. Produk, dokumen, refleksi, riwayat pendidikan, dan sebagainya **sengaja kosong** ("Belum dilengkapi") sampai Anda mengisinya.
3. Teks bagian **Penutup** awal (harapan, terima kasih, komitmen, pesan akhir) adalah **templat netral** — tinjau dan ubah dengan kata-kata Anda; *Refleksi Perjalanan* sengaja dikosongkan.
4. Tidak ada foto anak sungguhan; ilustrasi bersifat generik. Pastikan dokumen yang memuat identitas murid diberi akses **Terbatas**.
5. Refleksi memakai kerangka field (konteks → pengalaman → berhasil → tantangan → pembelajaran → rencana perbaikan) sebagai templat isian.

---

## 8. Deployment & keamanan

1. Sediakan PostgreSQL persisten dan setel `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` sebagai variabel lingkungan platform (bukan di kode).
2. `npm ci && npm run build && npm start`. Tabel & data awal dibuat otomatis saat permintaan pertama.
3. Gunakan **HTTPS**. Pastikan reverse proxy meneruskan `X-Forwarded-Proto` (dan `X-Forwarded-Host`) agar atribut cookie dan pemeriksaan asal (CSRF) benar.
4. Ganti kata sandi awal setelah login pertama; jangan membagikan `.env`.
5. Periksa batas ukuran body permintaan pada proxy/platform (unggah ≤ 60 MB, restore ≤ 150 MB); naikkan bila perlu.
6. Jadwalkan `pg_dump` berkala dan unduh backup JSON sebelum perubahan besar.
7. Pembatas login bersifat per-proses; bila menjalankan banyak instans, pasang pembatas di tingkat proxy/WAF.

### Menyiapkan hosting HTTPS sendiri (Vercel / Railway / Fly.io / VPS)

Contoh Vercel (butuh akun & token milik Anda):

```bash
npm i -g vercel
vercel link           # hubungkan ke project Anda
vercel env add DATABASE_URL production
vercel env add ADMIN_USERNAME production      # fazara
vercel env add ADMIN_PASSWORD production      # secret, minimal 8 karakter
vercel deploy --prod
```

Lalu jalankan `npx tsx scripts/set-admin.ts --username fazara` pada environment production (atau biarkan bootstrap server
membuat akun saat pertama kali diakses) dan buka `https://<domain-anda>/admin`.

### Status publikasi di lingkungan Arena

Lingkungan sandbox Arena hanya menyediakan **preview HTTPS sementara** yang dibuat oleh proses build platform
(`build_and_start`). Sanboxed ini **tidak** memuat CLI/token deploy (Vercel, Netlify, Cloudflare, Railway, …), tidak memiliki
git remote, dan tidak menyediakan aksi "Publish/Deploy" yang dapat dipanggil dari dalam sandbox. Karena itu:

- Alamat HTTPS yang benar-benar tersedia di sini adalah URL preview yang diberikan platform setelah build. URL tersebut
  **bersifat sementara**: sandbox baru dibuat untuk setiap sesi, dan URL lama otomatis mati (proxy membalas `502`
  "sandbox is running but port is not open"). Preview ini bukan domain publik permanen dan tidak bisa dijamin abadi.
- Untuk **domain permanen**, lakukan deployment ke hosting sendiri (Vercel/Railway/Fly/Netlify) atau gunakan fitur
  **Publish/Deploy** pada antarmuka Arena di luar sandbox ini, lalu setel variabel lingkungan
  `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.
- Jangan menuliskan URL `https://` secara manual di konten: alamat final harus berasal dari platform/hosting.

### Deployment ke domain permanen (langkah persis)

Proyek ini sudah siap deploy apa pun. Dua jalur yang paling cepat:

**A. Vercel (paling mudah, HTTPS otomatis, domain gratis `*.vercel.app`)**

```bash
# 1. Di terminal Anda (bukan di sandbox), install Vercel CLI
npm i -g vercel

# 2. Upload proyek ini (pastikan .env TIDAK ikut ter-upload — sudah ada di .gitignore)
cd /path/ke/e-portofolio
vercel link
vercel --prod
```

Saat ditanya, atur **Environment Variables** (tersimpan di hosting, bukan di kode):

```
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/nama_db?sslmode=require
ADMIN_USERNAME=fazara
ADMIN_PASSWORD=<kata sandi Anda>
FORCE_SECURE_COOKIES=1
```

Lalu jalankan sekali pada environment production agar hash password tersimpan di database hosting:

```bash
ADMIN_USERNAME=fazara ADMIN_PASSWORD='<kata sandi Anda>' npx tsx scripts/set-admin.ts
```

Terakhir, hubungkan domain kustom: `vercel domains add domain-anda.sch.id` → `vercel alias`.

**B. Railway / Render / Fly.io / VPS (Docker)**

`Dockerfile` dan `.dockerignore` sudah tersedia di root proyek:

```bash
docker build -t eportofolio .
docker run -d -p 3000:3000 --env-file .env eportofolio
```

Di Railway/Render: pilih **Dockerfile** sebagai build method, lalu isi environment variable yang sama seperti di atas.
Di VPS: taruh di belakang Nginx/Caddy dengan sertifikat Let's Encrypt dan teruskan `X-Forwarded-Proto: https`.

> **Penting untuk database**: `DATABASE_URL` harus menunjuk ke PostgreSQL **persisten** (Postgres Railway/Neon/Supabase,
> atau PostgreSQL di VPS Anda). Database sandbox Arena bersifat sementara, sehingga preview Arena tidak cocok untuk
> hosting permanen. Gunakan `pg_dump`/`pg_restore` untuk memindahkan data dari sandbox ke database hosting.

## 9. Pengujian

- `npx next typegen`, `npm exec tsc -- --noEmit`, `npm run build` — lulus.
- `BASE=http://127.0.0.1:3000 bash scripts/e2e.sh` — **110 pemeriksaan** terhadap server berjalan: halaman publik, perlindungan API/halaman admin, login/logout & sesi,
  CRUD & validasi, keterkaitan produk-siklus (konten Siklus 2/3 tidak tertukar), draf & terbatas tidak bocor (halaman, API, detail, pencarian), upload & penolakan berkas palsu,
  akses berkas publik/privat (termasuk berubah saat entri diubah), Range, path traversal, pengaturan & tema, reorder, video, backup → hapus → restore, logout.
  Skrip membuat dan menghapus data uji; jalankan pada instalasi baru atau reset database sesudahnya.
- Pemeriksaan browser (Playwright + Chromium headless, dijalankan manual; skrip tidak disertakan): 5 halaman publik + login pada lebar 390/768/1366 px
  tanpa overflow horizontal, gambar rusak, atau galat konsol; menu mobile; tombol Beranda; pemilih siklus UAS mempertahankan submenu (dan sebaliknya);
  alur UI admin (login gagal/berhasil, unggah gambar, simpan, batalkan perubahan, ubah, hapus dengan konfirmasi, pengaturan, logout).
- **Belum diuji**: perangkat/peramban nyata selain Chromium, pembaca layar, unggahan berukuran puluhan MB lewat proxy platform, dan penilaian estetika visual
  secara manual (pemeriksaan otomatis hanya mencakup tata letak, gambar, dan galat).
