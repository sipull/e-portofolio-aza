#!/bin/bash
# Uji alur nyata terhadap server yang sedang berjalan.
# Pemakaian: BASE=http://127.0.0.1:3100 bash scripts/e2e.sh
# Memerlukan: curl, python3, dan ADMIN_PASSWORD pada .env (atau variabel lingkungan ADMIN_PASSWORD).
# CATATAN: skrip ini MEMBUAT dan MENGHAPUS entri uji, serta melakukan restore backup yang baru dibuatnya.
B=${BASE:-http://127.0.0.1:3100}
J=/tmp/cj.txt
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
rm -f $J
pass=0; fail=0
ok(){ echo "  ✔ $1"; pass=$((pass+1)); }
no(){ echo "  ✘ $1  -> $2"; fail=$((fail+1)); }
chk(){ if [ "$2" == "$3" ]; then ok "$1"; else no "$1" "diharapkan=$2 aktual=$3"; fi; }
has(){ if echo "$2" | grep -q -- "$3"; then ok "$1"; else no "$1" "tidak memuat: $3"; fi; }
hasnt(){ if echo "$2" | grep -q -- "$3"; then no "$1" "BOCOR: $3"; else ok "$1"; fi; }
code(){ curl -s -o /dev/null -w '%{http_code}' "$@"; }
jget(){ python3 -c "import sys,json; d=json.load(sys.stdin); print(eval('d'+sys.argv[1]))" "$1"; }
jfile(){ python3 -c 'import sys,json;print(json.dumps(json.load(sys.stdin)["file"]))'; }

echo "== Halaman publik"
for p in / /profil /uts /uas "/uas?menu=materi&siklus=3" /penutup "/cari?q=siklus" /admin /api/health; do
  chk "GET $p" 200 "$(code $B$p)"
done
HOME_HTML=$(curl -s $B/)
has "Beranda: judul" "$HOME_HTML" "Ruang Belajar Saya"
has "Beranda: Siklus 4 dari DB" "$HOME_HTML" "Siklus 4"
has "Beranda: tombol Jelajahi" "$HOME_HTML" "Jelajahi Portofolio"
has "Beranda: tombol Kenali Saya" "$HOME_HTML" "Kenali Saya"
has "Beranda: tombol Lihat Perjalanan PPG" "$HOME_HTML" "Lihat Perjalanan PPG"
chk "404 halaman tak ada" 404 "$(code $B/tidak-ada)"

echo "== Perlindungan admin"
chk "POST /api/entries tanpa login" 401 "$(code -X POST $B/api/entries -H 'Content-Type: application/json' -d '{}')"
chk "PUT /api/settings tanpa login" 401 "$(code -X PUT $B/api/settings -H 'Content-Type: application/json' -d '{}')"
chk "GET /api/backup tanpa login" 401 "$(code $B/api/backup)"
chk "POST /api/upload tanpa login" 401 "$(code -X POST $B/api/upload)"
chk "GET /api/upload tanpa login" 401 "$(code $B/api/upload)"
chk "/admin/konten tanpa login redirect" 307 "$(code $B/admin/konten)"
ADM=$(curl -s $B/admin)
has "/admin menampilkan form login" "$ADM" "Masuk Admin"
hasnt "/admin tanpa login tak memuat dashboard" "$ADM" "Ringkasan konten"

echo "== Login"
chk "login salah" 401 "$(code -X POST $B/api/auth/login -H 'Content-Type: application/json' -d '{"username":"admin","password":"salah-salah"}')"
chk "login kosong" 400 "$(code -X POST $B/api/auth/login -H 'Content-Type: application/json' -d '{"username":"","password":""}')"
chk "login cross-origin ditolak" 403 "$(code -X POST $B/api/auth/login -H 'Origin: https://evil.example' -H 'Content-Type: application/json' -d '{"username":"admin","password":"x"}')"
PW=${ADMIN_PASSWORD:-$(grep ^ADMIN_PASSWORD "$ROOT/.env" | cut -d= -f2-)}
chk "login benar" 200 "$(code -c $J -X POST $B/api/auth/login -H 'Content-Type: application/json' -d "{\"username\":\"admin\",\"password\":\"$PW\"}")"
has "cookie HttpOnly" "$(cat $J)" "HttpOnly"
SESS=$(curl -s -b $J $B/api/auth/session)
has "session authenticated" "$SESS" '"authenticated":true'
DASH=$(curl -s -b $J $B/admin)
has "dashboard tampil setelah login" "$DASH" "Ringkasan konten"
has "dashboard: Kelola konten" "$DASH" "Kelola konten"

echo "== CRUD entri"
R=$(curl -s -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"materi","title":"Materi Uji Publik","summary":"Ringkasan uji","cycle":3,"status":"published","access":"public","data":{"teks":"## Judul\n- poin satu\n- poin **dua**"}}')
ID1=$(echo "$R" | jget "['entry']['id']"); PID=$(echo "$R" | jget "['entry']['productId']")
[ -n "$ID1" ] && ok "create materi publik id=$ID1" || no "create materi" "$R"
[ "$PID" != "None" ] && ok "auto-link ke produk terpilih Siklus 3 (productId=$PID)" || no "auto-link produk" "$R"
R=$(curl -s -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"materi","title":"RAHASIA-TERBATAS-XYZ","cycle":3,"access":"private","data":{"teks":"isi rahasia"}}')
ID2=$(echo "$R" | jget "['entry']['id']")
R=$(curl -s -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"materi","title":"MATERI-DRAF-XYZ","cycle":2,"status":"draft","data":{"teks":"draf"}}')
ID3=$(echo "$R" | jget "['entry']['id']")
R=$(curl -s -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"materi","title":"Materi Siklus Dua","cycle":2,"data":{"teks":"ISI-SIKLUS-DUA"}}')
ID4=$(echo "$R" | jget "['entry']['id']")
chk "validasi: judul kosong ditolak" 400 "$(code -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"materi","title":"  ","cycle":2}')"
chk "validasi: jenis tak dikenal" 400 "$(code -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"xxx","title":"a"}')"
chk "validasi: siklus wajib" 400 "$(code -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"materi","title":"a"}')"
chk "validasi: URL javascript: ditolak" 400 "$(code -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"media_ajar","title":"a","cycle":2,"data":{"url":"javascript:alert(1)"}}')"

echo "== Siklus yang benar & filter akses di server"
S3=$(curl -s "$B/uas?menu=materi&siklus=3")
has "UAS siklus 3 memuat materi siklus 3" "$S3" "Materi Uji Publik"
hasnt "UAS siklus 3 tak memuat materi siklus 2" "$S3" "ISI-SIKLUS-DUA"
hasnt "UAS siklus 3 tak bocor entri terbatas" "$S3" "RAHASIA-TERBATAS-XYZ"
S2=$(curl -s "$B/uas?menu=materi&siklus=2")
has "UAS siklus 2 memuat materi siklus 2" "$S2" "Materi Siklus Dua"
hasnt "UAS siklus 2 tak memuat materi siklus 3" "$S2" "Materi Uji Publik"
hasnt "UAS siklus 2 tak menampilkan draf" "$S2" "MATERI-DRAF-XYZ"
UTS=$(curl -s "$B/uts?menu=materi")
hasnt "UTS tak memuat materi UAS" "$UTS" "Materi Uji Publik"
API=$(curl -s "$B/api/entries")
hasnt "API publik tak bocor terbatas" "$API" "RAHASIA"
hasnt "API publik tak bocor draf" "$API" "MATERI-DRAF-XYZ"
has "API publik memuat entri publik" "$API" "Materi Uji Publik"
chk "GET /api/entries/$ID2 (terbatas) publik" 404 "$(code $B/api/entries/$ID2)"
chk "GET /api/entries/$ID3 (draf) publik" 404 "$(code $B/api/entries/$ID3)"
chk "GET /api/entries/$ID1 (publik)" 200 "$(code $B/api/entries/$ID1)"
SRCH=$(curl -s "$B/cari?q=RAHASIA")
hasnt "pencarian tak bocor terbatas" "$SRCH" "RAHASIA-TERBATAS"
SRCH2=$(curl -s "$B/cari?q=Materi%20Uji")
has "pencarian menemukan publik" "$SRCH2" "Materi Uji Publik"
ADMAPI=$(curl -s -b $J "$B/api/entries")
has "admin API melihat terbatas" "$ADMAPI" "RAHASIA-TERBATAS-XYZ"
ADMPAGE=$(curl -s -b $J "$B/uas?menu=materi&siklus=3")
has "admin melihat terbatas (dengan badge) di situs" "$ADMPAGE" "RAHASIA-TERBATAS-XYZ"

echo "== Update / persisten"
chk "PATCH judul" 200 "$(code -b $J -X PATCH $B/api/entries/$ID1 -H 'Content-Type: application/json' -d '{"title":"Materi Uji Publik (revisi)"}')"
has "perubahan tampil di situs" "$(curl -s "$B/uas?menu=materi&siklus=3")" "Materi Uji Publik (revisi)"
chk "PATCH jadi private" 200 "$(code -b $J -X PATCH $B/api/entries/$ID1 -H 'Content-Type: application/json' -d '{"access":"private"}')"
hasnt "setelah privat, hilang dari publik" "$(curl -s "$B/uas?menu=materi&siklus=3")" "revisi"
chk "PATCH kembali publik" 200 "$(code -b $J -X PATCH $B/api/entries/$ID1 -H 'Content-Type: application/json' -d '{"access":"public"}')"

echo "== Produk terpilih"
R=$(curl -s -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"produk","title":"Produk Uji Siklus 4","cycle":4,"data":{"terpilih":"ya","kelas":"Kelas IV","mataPelajaran":"IPAS","topik":"Tumbuhan"}}')
S3=$(curl -s "$B/uas?menu=identitas&siklus=4")
has "identitas produk baru tampil" "$S3" "Produk Uji Siklus 4"
has "identitas: kelas tampil" "$S3" "Kelas IV"
hasnt "produk lama (placeholder) diturunkan" "$S3" "Produk Pembelajaran Terpilih Siklus 4"

echo "== Upload & akses berkas"
printf '%%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%%%EOF\n' > /tmp/uji.pdf
python3 - <<'EOF'
import base64
open('/tmp/uji.png','wb').write(base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='))
open('/tmp/palsu.pdf','wb').write(b'MZ\x90\x00 ini bukan pdf')
open('/tmp/jahat.exe','wb').write(b'MZ')
open('/tmp/jahat.html.pdf','wb').write(b'<script>alert(1)</script>')
EOF
chk "upload tanpa login" 401 "$(code -X POST -F file=@/tmp/uji.pdf $B/api/upload)"
U=$(curl -s -b $J -F file=@/tmp/uji.pdf $B/api/upload)
PDFURL=$(echo "$U" | jget "['file']['url']"); [ -n "$PDFURL" ] && ok "upload PDF -> $PDFURL" || no "upload PDF" "$U"
U2=$(curl -s -b $J -F file=@/tmp/uji.png $B/api/upload); PNGURL=$(echo "$U2" | jget "['file']['url']"); [ -n "$PNGURL" ] && ok "upload PNG" || no "upload PNG" "$U2"
chk "tolak ekstensi .exe" 400 "$(code -b $J -F file=@/tmp/jahat.exe $B/api/upload)"
chk "tolak isi palsu (.pdf bukan PDF)" 400 "$(code -b $J -F file=@/tmp/palsu.pdf $B/api/upload)"
chk "tolak html menyamar .pdf" 400 "$(code -b $J -F file=@/tmp/jahat.html.pdf $B/api/upload)"
chk "berkas belum dipakai: publik 404" 404 "$(code $B$PDFURL)"
chk "berkas belum dipakai: admin 200" 200 "$(code -b $J $B$PDFURL)"
chk "path traversal ditolak" 404 "$(code --path-as-is "$B/api/media/..%2f..%2f.env")"
chk "path traversal 2" 404 "$(code --path-as-is "$B/api/media/%2e%2e%2fpackage.json")"
curl -s -b $J -X PATCH $B/api/entries/$ID2 -H 'Content-Type: application/json' -d "{\"data\":{\"lampiran\":[$(echo "$U" | jfile)]}}" >/dev/null
chk "berkas pada entri privat: publik 404" 404 "$(code $B$PDFURL)"
curl -s -b $J -X PATCH $B/api/entries/$ID1 -H 'Content-Type: application/json' -d "{\"data\":{\"lampiran\":[$(echo "$U" | jfile),$(echo "$U2" | jfile)]}}" >/dev/null
chk "berkas pada entri publik: publik 200" 200 "$(code $B$PDFURL)"
HDR=$(curl -s -D - -o /dev/null $B$PDFURL)
has "Content-Type pdf" "$HDR" "application/pdf"
has "nosniff" "$HDR" "nosniff"
has "inline" "$HDR" "inline"
chk "download=1" 200 "$(code "$B$PDFURL?download=1")"
has "attachment saat download" "$(curl -s -D - -o /dev/null "$B$PDFURL?download=1")" "attachment"
chk "Range request 206" 206 "$(code -H 'Range: bytes=0-9' $B$PDFURL)"
PUB=$(curl -s "$B/uas?menu=materi&siklus=3")
has "halaman publik menampilkan tombol unduh" "$PUB" "Unduh"
curl -s -b $J -X PATCH $B/api/entries/$ID1 -H 'Content-Type: application/json' -d '{"access":"private"}' >/dev/null
chk "entri jadi privat: berkas publik 404 lagi" 404 "$(code $B$PDFURL)"
curl -s -b $J -X PATCH $B/api/entries/$ID1 -H 'Content-Type: application/json' -d '{"access":"public"}' >/dev/null

echo "== Pengaturan"
chk "PUT settings" 200 "$(code -b $J -X PUT $B/api/settings -H 'Content-Type: application/json' -d '{"tagline":"Tagline Uji Persisten","colorPrimary":"#aa3322","showHomeVideos":"0"}')"
chk "warna invalid ditolak" 400 "$(code -b $J -X PUT $B/api/settings -H 'Content-Type: application/json' -d '{"colorPrimary":"red;}</style><script>"}')"
H=$(curl -s $B/)
has "pengaturan diterapkan (tagline)" "$H" "Tagline Uji Persisten"
has "tema diterapkan (warna)" "$H" "#aa3322"
curl -s -b $J -X PUT $B/api/settings -H 'Content-Type: application/json' -d '{"tagline":"Belajar • Berkembang • Berdampak","colorPrimary":"#1b6fb5","showHomeVideos":"1"}' >/dev/null

echo "== Reorder"
chk "reorder" 200 "$(code -b $J -X POST $B/api/entries/reorder -H 'Content-Type: application/json' -d "{\"ids\":[$ID4,$ID1]}")"
chk "reorder invalid" 400 "$(code -b $J -X POST $B/api/entries/reorder -H 'Content-Type: application/json' -d '{"ids":[1,1]}')"

echo "== Video"
curl -s -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"video","title":"Video Uji","page":"beranda","data":{"url":"https://youtu.be/dQw4w9WgXcQ"}}' >/dev/null
has "video tampil di beranda (embed aman)" "$(curl -s $B/)" "youtube-nocookie.com/embed/dQw4w9WgXcQ"

echo "== Backup & restore"
BK=$(curl -s -b $J "$B/api/backup")
echo "$BK" > /tmp/backup.json
has "backup format" "$BK" "eportofolio-fatimah-backup"
has "backup memuat entri privat" "$BK" "RAHASIA-TERBATAS-XYZ"
BKB=$(python3 -c "import json;print(json.dumps({'backup':json.load(open('/tmp/backup.json'))}))")
DR=$(curl -s -b $J -X POST "$B/api/restore?dryRun=1" -H 'Content-Type: application/json' -d "$BKB")
has "dry-run valid" "$DR" '"dryRun":true'
chk "restore tanpa konfirmasi ditolak" 400 "$(code -b $J -X POST $B/api/restore -H 'Content-Type: application/json' -d "$BKB")"
chk "restore backup rusak ditolak" 400 "$(code -b $J -X POST $B/api/restore -H 'Content-Type: application/json' -d '{"backup":{"format":"x"},"confirm":true}')"
chk "restore entri rusak ditolak" 400 "$(code -b $J -X POST $B/api/restore -H 'Content-Type: application/json' -d '{"backup":{"format":"eportofolio-fatimah-backup","version":1,"settings":{},"media":[],"entries":[{"id":1,"type":"zzz","title":"x"}]},"confirm":true}')"
curl -s -b $J -X DELETE $B/api/entries/$ID1 >/dev/null
curl -s -b $J -X DELETE $B/api/entries/$ID4 >/dev/null
chk "entri terhapus (404)" 404 "$(code -b $J $B/api/entries/$ID1)"
BKB2=$(python3 -c "import json;print(json.dumps({'backup':json.load(open('/tmp/backup.json')),'confirm':True}))")
chk "restore dengan konfirmasi" 200 "$(code -b $J -X POST $B/api/restore -H 'Content-Type: application/json' -d "$BKB2")"
chk "entri pulih setelah restore" 200 "$(code -b $J $B/api/entries/$ID1)"
has "konten pulih tampil di situs" "$(curl -s "$B/uas?menu=materi&siklus=2")" "Materi Siklus Dua"
chk "berkas pulih & publik" 200 "$(code $B$PDFURL)"
CN=$(curl -s -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{"type":"materi","title":"Setelah restore","cycle":2}' | jget "['ok']")
chk "sequence id sehat setelah restore" True "$CN"

echo "== Hapus"
chk "DELETE entri" 200 "$(code -b $J -X DELETE $B/api/entries/$ID3)"
chk "DELETE lagi -> 404" 404 "$(code -b $J -X DELETE $B/api/entries/$ID3)"
chk "DELETE media terpakai -> 409" 409 "$(code -b $J -X DELETE $B/api/media/$(basename $PDFURL))"

echo "== Ganti kata sandi (validasi)"
chk "sandi lama salah" 400 "$(code -b $J -X POST $B/api/auth/password -H 'Content-Type: application/json' -d '{"current":"salah","next":"sandi-baru-123456"}')"
chk "sandi baru terlalu pendek" 400 "$(code -b $J -X POST $B/api/auth/password -H 'Content-Type: application/json' -d "{\"current\":\"$PW\",\"next\":\"pendek\"}")"

echo "== Logout"
OLD=$(grep ep_session $J | awk '{print $7}')
chk "logout" 200 "$(code -b $J -c $J -X POST $B/api/auth/logout)"
chk "setelah logout API 401" 401 "$(code -b $J -X POST $B/api/entries -H 'Content-Type: application/json' -d '{}')"
chk "token lama tidak berlaku lagi" 401 "$(code -H "Cookie: ep_session=$OLD" -X POST $B/api/entries -H 'Content-Type: application/json' -d '{}')"
chk "setelah logout /admin/konten redirect" 307 "$(code -b $J $B/admin/konten)"
echo
echo "HASIL: $pass lulus, $fail gagal"
