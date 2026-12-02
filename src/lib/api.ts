import { HttpError } from "@/lib/errors";

export function jsonError(status: number, message: string, extra?: Record<string, unknown>): Response {
  return Response.json({ ok: false, error: message, ...extra }, { status, headers: { "Cache-Control": "no-store" } });
}

export function jsonOk(data: Record<string, unknown> = {}, status = 200): Response {
  return Response.json({ ok: true, ...data }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Pembungkus: menangkap error agar stack trace / rahasia tidak pernah bocor ke klien. */
export function safe<C>(handler: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      return await handler(req, ctx);
    } catch (e) {
      if (e instanceof HttpError) return jsonError(e.status, e.message);
      console.error("[api]", e);
      return jsonError(500, "Terjadi kesalahan pada server. Silakan coba lagi.");
    }
  };
}

export async function readJson(req: Request, maxBytes = 1_000_000): Promise<unknown> {
  const len = Number(req.headers.get("content-length") ?? "0");
  if (len > maxBytes) throw new HttpError(413, "Data yang dikirim terlalu besar.");
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "Data yang dikirim terlalu besar.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "Format data tidak valid (bukan JSON).");
  }
}

export function clientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

export function parseId(v: string): number {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 2_000_000_000) throw new HttpError(400, "ID tidak valid.");
  return n;
}
