import { jsonError, jsonOk, safe } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { listMedia, saveUpload } from "@/lib/media";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Daftar berkas (admin). */
export const GET = safe(async (req: Request) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  return jsonOk({ files: await listMedia() });
});

/** Unggah satu berkas (multipart/form-data: file, alt?). Validasi tipe, ukuran, nama, dan isi dilakukan di server. */
export const POST = safe(async (req: Request) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError(400, "Permintaan unggah tidak valid.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError(400, "Pilih berkas yang akan diunggah.");
  const alt = typeof form.get("alt") === "string" ? (form.get("alt") as string) : undefined;
  const ref = await saveUpload(file, alt);
  return jsonOk({ file: ref }, 201);
});
