import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

/** Pengguna belum login hanya melihat halaman login (children); shell admin hanya untuk sesi valid. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) return <>{children}</>;
  const s = await getSettings();
  return (
    <AdminShell username={session.username} siteName={s.siteName}>
      {children}
    </AdminShell>
  );
}
