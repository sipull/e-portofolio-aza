import { query } from "@/db";
import { ensureReady } from "@/db/bootstrap";

export const dynamic = "force-dynamic";

/** Health check: memastikan database dapat dijangkau dan skema/data awal siap. */
export async function GET() {
  try {
    await ensureReady();
    await query("select 1");
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[health]", e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
