import { PasswordForm, SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdminPage } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await requireAdminPage();
  const settings = await getSettings();
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-brand">Pengaturan Website</h1>
        <p className="text-ink-soft">Perubahan tersimpan di database dan langsung diterapkan ke halaman publik.</p>
      </header>
      <PasswordForm mustChange={session.mustChangePassword} />
      <SettingsForm initial={settings} />
    </div>
  );
}
