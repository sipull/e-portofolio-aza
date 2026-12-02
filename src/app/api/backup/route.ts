import { safe } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { exportBackup } from "@/lib/backup";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Ekspor backup JSON. ?files=0 untuk backup tanpa isi berkas (lebih kecil). */
export const GET = safe(async (req: Request) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const includeFiles = new URL(req.url).searchParams.get("files") !== "0";
  const data = await exportBackup(includeFiles);
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
  return new Response(JSON.stringify(data), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="backup-eportofolio-${stamp}${includeFiles ? "" : "-tanpa-berkas"}.json"`,
      "Cache-Control": "no-store",
    },
  });
});
