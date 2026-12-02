import { jsonError, jsonOk, safe } from "@/lib/api";
import { getSession, requireAdmin } from "@/lib/auth";
import { deleteMedia, getMediaMeta, readMediaBytes } from "@/lib/media";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ name: string }> };

const INLINE = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "video/mp4"]);

function parseRange(header: string | null, size: number): { start: number; end: number } | "invalid" | null {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return "invalid";
  let start: number;
  let end: number;
  if (m[1] === "") {
    const suffix = Number(m[2]);
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start > end || start >= size) return "invalid";
  return { start, end };
}

async function serve(req: Request, ctx: Ctx, headOnly: boolean): Promise<Response> {
  const { name } = await ctx.params;
  const meta = await getMediaMeta(name);
  if (!meta) return jsonError(404, "Berkas tidak ditemukan.");

  // Berkas terbatas: periksa izin SEBELUM mengirim isi. Jawaban sama dengan "tidak ditemukan" bagi pengunjung.
  if (meta.access !== "public") {
    const session = await getSession();
    if (!session) return jsonError(404, "Berkas tidak tersedia atau tidak memiliki izin akses.");
  }

  const download = new URL(req.url).searchParams.get("download") === "1";
  const asciiName = meta.originalName.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  const disposition = `${download || !INLINE.has(meta.mime) ? "attachment" : "inline"}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(meta.originalName)}`;

  const headers: Record<string, string> = {
    "Content-Type": meta.mime,
    "Content-Disposition": disposition,
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
    "Cache-Control": meta.access === "public" ? "public, max-age=300" : "private, no-store",
  };

  const range = parseRange(req.headers.get("range"), meta.size);
  if (range === "invalid") {
    return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${meta.size}` } });
  }
  const start = range?.start ?? 0;
  const end = range?.end ?? meta.size - 1;
  headers["Content-Length"] = String(end - start + 1);
  if (range) headers["Content-Range"] = `bytes ${start}-${end}/${meta.size}`;

  if (headOnly) return new Response(null, { status: range ? 206 : 200, headers });
  const buf = await readMediaBytes(name, start, end);
  if (!buf) return jsonError(404, "Berkas tidak ditemukan.");
  return new Response(buf as unknown as BodyInit, { status: range ? 206 : 200, headers });
}

export const GET = safe(async (req: Request, ctx: Ctx) => serve(req, ctx, false));
export const HEAD = safe(async (req: Request, ctx: Ctx) => serve(req, ctx, true));

export const DELETE = safe(async (req: Request, ctx: Ctx) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const { name } = await ctx.params;
  const force = new URL(req.url).searchParams.get("force") === "1";
  await deleteMedia(name, force);
  return jsonOk({ deleted: name });
});
