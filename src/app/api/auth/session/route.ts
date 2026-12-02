import { jsonOk, safe } from "@/lib/api";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const GET = safe(async () => {
  const s = await getSession();
  if (!s) return jsonOk({ authenticated: false });
  return jsonOk({ authenticated: true, username: s.username, mustChangePassword: s.mustChangePassword });
});
