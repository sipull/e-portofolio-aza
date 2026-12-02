"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Decor";
import { Icon } from "./Icon";
import { MAIN_NAV } from "@/lib/types";

export function SiteHeader({ siteName, subtitle }: { siteName: string; subtitle: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-50">
      <div className="relative bg-cream/95 shadow-[0_6px_20px_-14px_rgba(29,59,85,0.5)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 md:px-5">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={`${siteName} — ke Beranda`}>
            <Logo className="h-10 w-10 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-lg font-semibold text-brand md:text-xl">{siteName}</span>
              <span className="hidden truncate text-[0.72rem] font-medium text-aqua-700 sm:block">{subtitle}</span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {MAIN_NAV.map((n) => (
              <Link
                key={n.key}
                href={n.href}
                aria-current={isActive(n.href) ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive(n.href) ? "bg-brand text-white shadow-sm" : "text-ink hover:bg-sun-100"
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/cari"
              aria-label="Cari di portofolio"
              className="grid h-10 w-10 place-items-center rounded-full border border-brand-200 bg-white text-brand transition hover:bg-brand-50"
            >
              <Icon name="search" className="h-5 w-5" />
            </Link>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white lg:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <Icon name={open ? "close" : "menu"} className="h-5 w-5" />
            </button>
          </div>
        </div>

        {open && (
          <nav id="menu-mobile" aria-label="Navigasi utama (ponsel)" className="border-t border-brand-100 bg-cream px-4 pb-4 pt-2 lg:hidden">
            <ul className="grid gap-1.5">
              {MAIN_NAV.map((n) => (
                <li key={n.key}>
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    className={`block rounded-2xl px-4 py-3 text-base font-semibold ${
                      isActive(n.href) ? "bg-brand text-white" : "bg-white text-ink"
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <div className="scallop pointer-events-none absolute inset-x-0 top-full drop-shadow-[0_4px_4px_rgba(29,59,85,0.06)]" aria-hidden="true" />
    </header>
  );
}
