# Tautan Preview & Deployment Permanen

## Tautan preview HTTPS terbaru

Tautan preview **diberikan oleh platform Arena** setelah proses `build_and_start` selesai.
Tautan itu tampil di panel Preview pada antarmuka Arena, dan juga di hasil pemanggilan tool `build_and_start`.

**Cara memperbarui tautan:**
1. Minta saya menjalankan `build_and_start` (atau tekan tombol Build/Run di panel Arena).
2. Salin URL dari panel Preview — bentuknya: `https://3000-<id-sandbox>.e2b.app`
3. Buka `<URL>/admin` untuk masuk ke panel admin.

> Tautan preview **tidak abadi**. Setiap sesi Arena membuat sandbox baru; sandbox lama dimatikan dan tautannya
> membalas `502 "sandbox is running but port is not open"`. Karena itu, untuk alamat yang benar-benar permanen,
> lakukan deployment ke hosting sendiri (lihat bagian bawah).

## Yang perlu Anda siapkan untuk domain permanen

Satu-satunya syarat: satu database PostgreSQL **persisten** + satu hosting yang memberi sertifikat HTTPS otomatis.

### Langkah 1 — Siapkan database persisten (gratis)
- **Neon** (neon.tech), **Supabase**, atau **Railway Postgres**.
- Buat database, lalu salin *connection string*-nya. Bentuknya:
  `postgresql://USER:PASSWORD@HOST:5432/nama_db?sslmode=require`

### Langkah 2 — Deploy (pilih salah satu)

**Vercel (paling cepat, HTTPS & domain `*.vercel.app` gratis)**
```bash
npm i -g vercel
cd /path/ke/e-portofolio
vercel link
vercel --prod
```
Masukkan **Environment Variables** saat ditanya:
```
DATABASE_URL=postgresql://...   # dari langkah 1
ADMIN_USERNAME=fazara
ADMIN_PASSWORD=<kata sandi Anda>
FORCE_SECURE_COOKIES=1
```

**Railway / Render / Fly.io (Docker)**
```bash
docker build -t eportofolio .
docker run -d -p 3000:3000 --env-file .env eportofolio
```
Di Railway/Render pilih **Dockerfile** sebagai build method, lalu isi environment variable yang sama.

### Langkah 3 — Sinkronkan akun admin & data
```bash
# pada environment production (bukan sandbox)
ADMIN_USERNAME=fazara ADMIN_PASSWORD='<kata sandi Anda>' npx tsx scripts/set-admin.ts
```
Kalau ada data di sandbox yang ingin dibawa:
```bash
pg_dump "$DATABASE_URL_SANDBOX" -Fc -f backup.dump
pg_restore -d "$DATABASE_URL_HOSTING" --clean backup.dump
```

### Langkah 4 — Domain sendiri (opsional)
- Vercel: `vercel domains add e-portofolio-anda.sch.id` → `vercel alias`
- Railway/Render: hubungkan domain di menu Settings → Custom Domain (HTTPS otomatis)

## Checklist setelah deploy
- [ ] `https://domain-anda/` membuka Beranda
- [ ] `https://domain-anda/profil`, `/uts`, `/uas`, `/penutup` terbuka
- [ ] `https://domain-anda/admin` menampilkan form login (bukan dashboard)
- [ ] Login `fazara` berhasil → Dashboard terlihat
- [ ] `/api/health` membalas `{"ok":true}`
- [ ] Unggah berkas di panel admin → berkas tampil di halaman publik
- [ ] Cookie sesi bertanda `Secure` (periksa di DevTools → Application → Cookies)
