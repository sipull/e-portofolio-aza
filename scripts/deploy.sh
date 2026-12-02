#!/usr/bin/env bash
# =============================================================================
#  SKRIP DEPLOY E-PORTOFOLIO PPG → HOSTING PERMANEN (HTTPS otomatis)
# =============================================================================
#  Menjalankan seluruh alur: cek prasyarat → backup → deploy → verifikasi.
#  Pakai:  bash scripts/deploy.sh
#
#  Script ini aman dijalankan berkali-kali. Jangan pernah menghapus
#  /tmp/eportofolio-backup.dump — di sanalah salinan data Anda tersimpan.
# =============================================================================
set -euo pipefail

GREEN='\033[0;32m'; YELLOW='\033[0;33m'; BLUE='\033[0;34m'; RED='\033[0;31m'; NC='\033[0m'
ok()   { echo -e "${GREEN}✔${NC} $*"; }
warn() { echo -e "${YELLOW}!${NC} $*"; }
info() { echo -e "${BLUE}→${NC} $*"; }
die()  { echo -e "${RED}✘ $*${NC}"; exit 1; }

cd "$(dirname "$0")/.."
ROOT="$(pwd)"

# Muat .env bila ada (variabel yang sudah diset di shell tidak ditimpa).
if [ -f ".env.local" ]; then set -a; . ./.env.local; set +a; fi
if [ -f ".env" ]; then set -a; . ./.env; set +a; fi
BACKUP_DIR="${BACKUP_DIR:-/tmp/eportofolio-backup}"
mkdir -p "$BACKUP_DIR"
DUMP="$BACKUP_DIR/eportofolio.dump"
STAMP="$(date +%Y%m%d-%H%M)"

echo
echo "══════════════════════════════════════════════════════════"
echo "  DEPLOY E-PORTOFOLIO PPG — HOSTING PERMANEN"
echo "══════════════════════════════════════════════════════════"
echo

# ---------------------------------------------------------------- 1. Prasyarat
echo "【1】Prasyarat"
command -v node >/dev/null || die "Node.js belum terpasang. Ambil dari https://nodejs.org (versi 20+)."
command -v npm  >/dev/null || die "npm belum terpasang."
command -v git  >/dev/null || die "git belum terpasang."
command -v psql >/dev/null || die "psql (PostgreSQL client) belum terpasang. Di Ubuntu: sudo apt install postgresql-client"
ok "Node $(node -v | sed 's/v//'), npm $(npm -v), git $(git --version | awk '{print $3}')"
if [ -n "${DATABASE_URL:-}" ]; then ok "DATABASE_URL tersedia (lokal)"; else warn "DATABASE_URL tidak diset — backup data lokal dilewati"; fi
echo

# ---------------------------------------------------------------- 2. Backup
echo "【2】Backup data (sebelum deploy)"
if [ -n "${DATABASE_URL:-}" ]; then
  pg_dump "$DATABASE_URL" -Fc -f "$DUMP"
  SIZE="$(du -h "$DUMP" | cut -f1)"
  ok "Backup database → $DUMP ($SIZE)"
  # Backup berkas media sebagai file terpisah (opsional, tapi berguna)
  if psql "$DATABASE_URL" -t -A -c "select 1 from media limit 1" | grep -q 1; then
    psql "$DATABASE_URL" -t -A -F'|' -c "select name, original_name from media" > "$BACKUP_DIR/media-list.txt"
    ok "Daftar berkas media → $BACKUP_DIR/media-list.txt"
  fi
else
  warn "Lewati backup (tidak ada DATABASE_URL lokal)"
fi
echo

# ---------------------------------------------------------------- 3. Pilih hosting
echo "【3】Pilih hosting"
echo "  A) Vercel   → domain *.vercel.app gratis, HTTPS otomatis, paling mudah"
echo "  B) Railway  → domain *.railway.app, bisa pakai PostgreSQL托管 di tempat yang sama"
echo "  C) Manual   → sudah punya VPS + domain + PostgreSQL (pakai Docker)"
echo
read -r -p "  Pilih [A/B/C]: " PILIH
PILIH="${PILIH:-A}"
echo

case "$PILIH" in
  A|a|AVERCEL|vercel)
    echo "════════ DEPLOY KE VERCEL ════════"
    command -v vercel >/dev/null || { info "Memasang Vercel CLI…"; npm i -g vercel; }
    info "Login ke Vercel (browser akan terbuka):"
    vercel login
    info "Menghubungkan project…"
    vercel link --yes || vercel link
    echo
    info "Menyiapkan environment variable…"
    read -r -p "  DATABASE_URL hosting (tempel dari Neon/Supabase/Railway): " HOST_DB
    read -r -p "  ADMIN_USERNAME [fazara]: " HOST_USER; HOST_USER="${HOST_USER:-fazara}"
    read -r -s -p "  ADMIN_PASSWORD (tidak akan ditampilkan): " HOST_PASS; echo
    if [ -z "$HOST_DB" ] || [ -z "$HOST_PASS" ]; then die "DATABASE_URL dan ADMIN_PASSWORD wajib diisi."; fi
    vercel env add DATABASE_URL production <<< "$HOST_DB" || true
    vercel env add ADMIN_USERNAME production <<< "$HOST_USER" || true
    vercel env add ADMIN_PASSWORD production <<< "$HOST_PASS" || true
    vercel env add FORCE_SECURE_COOKIES production <<< "1" || true
    ok "Environment variable production diset"
    echo
    info "Deploy ke production…"
    vercel --prod --yes
    URL="$(vercel ls 2>/dev/null | grep -Eo 'https://[a-z0-9.-]+\.vercel\.app' | head -1 || true)"
    echo
    ok "Deploy selesai.${URL:+ Alamat: $URL}"
    ;;
  B|b|RAILWAY|railway)
    echo "════════ DEPLOY KE RAILWAY ════════"
    command -v railway >/dev/null || { info "Memasang Railway CLI…"; npm i -g @railway/cli; }
    info "Login ke Railway:"; railway login
    info "Membuat project (pilih nama saat ditanya):"; railway init
    info "Menambahkan PostgreSQL:"; railway add --database postgres || warn "Lewati (pakai database luar)"
    info "Deploy:"; railway up
    ok "Deploy selesai. Ambil domain dari dashboard Railway (Generate Domain)."
    ;;
  C|c|MANUAL|manual)
    echo "════════ DEPLOY MANUAL (Docker) ════════"
    info "Membangun image…"
    docker build -t eportofolio .
    info "Menjalankan…"
    docker run -d --name eportofolio -p 3000:3000 --restart unless-stopped \
      -e DATABASE_URL="${DATABASE_URL:?isi DATABASE_URL}" \
      -e ADMIN_USERNAME="${ADMIN_USERNAME:-fazara}" \
      -e ADMIN_PASSWORD="${ADMIN_PASSWORD:?isi ADMIN_PASSWORD}" \
      -e FORCE_SECURE_COOKIES=1 \
      eportofolio
    ok "Container berjalan. Letakkan Nginx/Caddy di depannya untuk HTTPS."
    ;;
  *) die "Pilihan tidak dikenal." ;;
esac
echo

# ---------------------------------------------------------------- 4. Verifikasi
echo "【4】Verifikasi"
if [ -n "${HOST_DB:-}" ]; then
  info "Memulihkan data ke database hosting…"
  pg_restore -d "$HOST_DB" --clean --if-exists --no-owner "$DUMP" && ok "Data dipulihkan" || warn "pg_restore gagal — coba manual: pg_restore -d \"\$HOST_DB\" --clean \"$DUMP\""
  info "Menjalankan skrip akun admin di database hosting…"
  ADMIN_USERNAME="${HOST_USER:-fazara}" ADMIN_PASSWORD="${HOST_PASS:-}" \
    npx tsx scripts/set-admin.ts --username "${HOST_USER:-fazara}" || warn "Lewati (jalankan manual bila perlu)"
fi
echo
echo "  Checklist manual (buka di browser):"
echo "    • https://domain-anda/                → Beranda"
echo "    • https://domain-anda/profil          → Profil Diri"
echo "    • https://domain-anda/uts             → UTS"
echo "    • https://domain-anda/uas             → UAS"
echo "    • https://domain-anda/penutup         → Penutup"
echo "    • https://domain-anda/admin           → form login (bukan dashboard)"
echo "    • https://domain-anda/api/health      → {\"ok\":true}"
echo "    • Login 'fazara' → Dashboard terbuka"
echo "    • Unggah 1 berkas di panel admin → tampil di halaman publik"
echo
ok "Selesai. Backup Anda tersimpan di: $BACKUP_DIR"
