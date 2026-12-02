import { jsonOk, safe } from "@/lib/api";
import { assertSameOrigin, destroySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const POST = safe(async (req: Request) => {
  const bad = assertSameOrigin(req);
  if (bad) return bad;
  await destroySession(req);
  return jsonOk();
});
