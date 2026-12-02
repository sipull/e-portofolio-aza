"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/site/Icon";
import { Spinner } from "./ui";
import { sendJson } from "./client-api";
import type { IconName } from "@/lib/types";

const ITEMS: { href: string; label: string; icon: IconName; exact?: boolean }[] = [
  { href: "/admin", label: "Dashboard", icon: "chart", exact: true },
  { href: "/admin/konten", label: "Kelola Konten", icon: "layers" },
  { href: "/admin/konten/baru", label: "Tambah Konten", icon: "plus" },
  { href: "/admin/berkas", label: "Berkas", icon: "folder" },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: "sliders" },
  { href: "/admin/backup", label: "Backup & Pemulihan", icon: "archive" },
];

export function AdminNav() {
  const pathname = usePathname();
  const active = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    if (href === "/admin/konten") return pathname === href || (pathname.startsWith("/admin/konten/") && !pathname.startsWith("/admin/konten/baru"));
    return pathname === href || pathname.startsWith(`${href}/`);
  };
  return (
    <nav aria-label="Menu admin" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
      {ITEMS.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={active(it.href, it.exact) ? "page" : undefined}
          className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
            active(it.href, it.exact) ? "bg-brand text-white shadow" : "text-ink hover:bg-sun-100"
          }`}
        >
          <Icon name={it.icon} className="h-4 w-4" /> {it.label}
        </Link>
      ))}
    </nav>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    await sendJson("/api/auth/logout", "POST");
    router.replace("/admin");
    router.refresh();
  }
  return (
    <button type="button" onClick={logout} disabled={busy} className="btn btn-outline btn-sm">
      {busy ? <Spinner /> : <Icon name="logout" className="h-4 w-4" />} Keluar
    </button>
  );
}
