import { MediaManager } from "@/components/admin/MediaManager";
import { requireAdminPage } from "@/lib/auth";
import { listMedia } from "@/lib/media";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  await requireAdminPage();
  const items = await listMedia();
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-brand">Berkas</h1>
        <p className="text-ink-soft">{items.length} berkas tersimpan di database. Akses publik ditentukan otomatis oleh entri yang memakainya.</p>
      </header>
      <MediaManager items={items} />
    </div>
  );
}
