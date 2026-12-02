import { BackupPanel } from "@/components/admin/BackupPanel";
import { requireAdminPage } from "@/lib/auth";
import { countsByType } from "@/lib/data";
import { mediaStats } from "@/lib/media";

export const dynamic = "force-dynamic";

export default async function BackupPage() {
  await requireAdminPage();
  const [byType, ms] = await Promise.all([countsByType(), mediaStats()]);
  const entries = Object.values(byType).reduce((a, c) => a + c.total, 0);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-brand">Backup & Pemulihan</h1>
        <p className="text-ink-soft">Cadangkan atau pulihkan seluruh konten, pengaturan, dan berkas.</p>
      </header>
      <BackupPanel counts={{ entries, media: ms.count }} />
    </div>
  );
}
