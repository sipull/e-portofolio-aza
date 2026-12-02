/**
 * Optimasi berkas gambar di dalam database.
 *
 * Mengurangi ukuran foto (yang dikirim dari WhatsApp/HP bisa 3–5 MB) menjadi
 * JPEG kualitas tinggi —/volumeville diperkecil. Ini penting agar website cepat
 * dan muat di hosting gratis yang punya kuota storage.
 *
 * Cara pakai:
 *   npx tsx scripts/optimize-images.ts            # simulasi: hanya laporan
 *   npx tsx scripts/optimize-images.ts --apply    # benar-benar menyimpan
 */
import "@/lib/load-env";
import { query } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import type { MediaRow } from "@/db/schema";

const APPLY = process.argv.includes("--apply");
const MAX_WIDTH = 1600;
const JPEG_QUALITY = 82;

async function main() {
  await ensureReady();
  const rows = await query<MediaRow>("SELECT * FROM media");
  const images = rows.filter((m) => m.mime.startsWith("image/"));
  const others = rows.filter((m) => !m.mime.startsWith("image/"));

  console.log(`Total berkas: ${rows.length} (gambar: ${images.length}, lain: ${others.length})`);
  const before = rows.reduce((a, m) => a + m.size, 0);
  console.log(`Ukuran total sekarang: ${(before / 1024 / 1024).toFixed(1)} MB\n`);

  let saved = 0;
  let changed = 0;

  for (const m of images) {
    // PNG besar → bisa dikompresi ke JPEG (kecuali yang berupa logo/ikon kecil).
    const isPng = m.mime === "image/png";
    const tiny = m.size < 120_000;
    if (!isPng && m.size < 400_000) continue;
    if (isPng && tiny) continue;

    try {
      const sharp = (await import("sharp")).default;
      const buf = await sharp(m.content).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).jpeg({ quality: JPEG_QUALITY }).toBuffer();
      const newSize = buf.length;
      const gain = m.size - newSize;
      if (gain <= 0) {
        console.log(`  · ${m.original_name} — sudah optimal (${(newSize / 1024).toFixed(0)} KB)`);
        continue;
      }
      changed++;
      saved += gain;
      console.log(`  ✓ ${m.original_name}`);
      console.log(`      ${(m.size / 1024).toFixed(0)} KB → ${(newSize / 1024).toFixed(0)} KB (hemat ${(gain / 1024).toFixed(0)} KB)`);
      if (APPLY) {
        await query(
          "UPDATE media SET content = $1, size = $2, mime = 'image/jpeg', original_name = $3 WHERE id = $4",
          [buf, newSize, m.original_name.replace(/\.(png|PNG)$/i, ".jpg"), m.id]
        );
      }
    } catch (e) {
      console.log(`  ✘ ${m.original_name} — gagal: ${e instanceof Error ? e.message.slice(0, 80) : "tidak diketahui"}`);
    }
  }

  console.log();
  if (changed === 0) {
    console.log("Tidak ada gambar yang perlu dioptimasi.");
  } else {
    console.log(`Potensi hemat: ${(saved / 1024 / 1024).toFixed(1)} MB pada ${changed} berkas.`);
    console.log(APPLY ? "Perubahan SUDAH disimpan ke database." : "Jalankan ulang dengan --apply untuk menyimpan.");
  }
  console.log(`Catatan: berkas video (${others.filter((m) => m.mime.startsWith("video/")).length}) tidak dioptimasi — pertimbangkan memakai tautan YouTube untuk menghemat kuota.`);
}

main().catch((e) => {
  console.error(`GAGAL: ${e instanceof Error ? e.message : "terjadi kesalahan"}`);
  process.exitCode = 1;
});
