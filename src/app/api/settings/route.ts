import { jsonError, jsonOk, readJson, safe } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/data";
import { validateSettings } from "@/lib/validate";

export const dynamic = "force-dynamic";

/** Pengaturan bersifat tampilan publik (nama situs, tema, teks); tidak memuat rahasia. */
export const GET = safe(async () => jsonOk({ settings: await getSettings() }));

export const PUT = safe(async (req: Request) => {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const v = validateSettings(await readJson(req, 200_000));
  if (!v.ok) return jsonError(400, v.error);
  const settings = await saveSettings(v.value);
  return jsonOk({ settings });
});
