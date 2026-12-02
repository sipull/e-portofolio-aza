import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/site/Decor";
import { Icon } from "@/components/site/Icon";
import { AdminNav, LogoutButton } from "./AdminNav";

export function AdminShell({ username, siteName, children }: { username: string; siteName: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-50/70 lg:flex">
      <aside className="border-b border-brand-100 bg-white p-3 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-4">
        <div className="mb-3 flex items-center gap-2.5 px-1 lg:mb-6">
          <Logo className="h-9 w-9 shrink-0" />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-base font-semibold text-brand">Panel Admin</p>
            <p className="truncate text-xs text-ink-soft">{siteName}</p>
          </div>
        </div>
        <AdminNav />
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 bg-white/80 px-4 py-3 backdrop-blur md:px-8">
          <p className="text-sm text-ink-soft">
            Masuk sebagai <span className="font-semibold text-ink">{username}</span>
          </p>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn btn-outline btn-sm">
              <Icon name="external" className="h-4 w-4" /> Lihat situs
            </Link>
            <LogoutButton />
          </div>
        </div>
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
