import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/site/EmptyState";
import { Icon } from "@/components/site/Icon";
import { isAdminViewer } from "@/lib/auth";
import { searchPublic } from "@/lib/data";
import { CONTENT_TYPES, PAGES, hrefForCycle, submenuLabel, type EntryRecord } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pencarian" };

function locate(e: EntryRecord): { href: string; where: string } {
  const page = PAGES[e.page].label;
  const sub = submenuLabel(e.page, e.submenu);
  if (e.page === "uts" || e.page === "uas") {
    return { href: hrefForCycle(e.cycle ?? 1, e.submenu ?? "identitas") + "#ruang-kerja", where: `${page} • Siklus ${e.cycle} • ${sub}` };
  }
  if (e.page === "profil" || e.page === "penutup") {
    return { href: `${PAGES[e.page].href}#bagian-${e.submenu ?? ""}`, where: `${page} • ${sub}` };
  }
  return { href: "/", where: page };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim().slice(0, 100);
  const admin = await isAdminViewer();
  const results = term.length >= 2 ? await searchPublic(term, admin) : [];

  return (
    <div className="mx-auto max-w-3xl px-5 pb-28 pt-12">
      <h1 className="text-4xl font-semibold text-brand">Cari di Portofolio</h1>
      <p className="mt-2 text-ink-soft">Pencarian hanya mencakup konten yang dipublikasikan untuk umum.</p>
      <form action="/cari" method="get" role="search" className="mt-6 flex gap-2">
        <label htmlFor="q" className="sr-only">Kata kunci</label>
        <input id="q" name="q" defaultValue={term} placeholder="mis. materi, asesmen, refleksi…" className="field" minLength={2} maxLength={100} />
        <button type="submit" className="btn btn-sun shrink-0"><Icon name="search" className="h-5 w-5" /> Cari</button>
      </form>

      <div className="mt-8" aria-live="polite">
        {term.length === 0 ? null : term.length < 2 ? (
          <EmptyState icon="search" title="Kata kunci terlalu pendek" description="Masukkan minimal 2 karakter." compact />
        ) : results.length === 0 ? (
          <EmptyState icon="search" title="Tidak ada hasil" description={`Tidak ditemukan konten publik untuk “${term}”.`} compact />
        ) : (
          <>
            <p className="mb-3 text-sm font-semibold text-ink-soft">{results.length} hasil untuk “{term}”</p>
            <ul className="space-y-3">
              {results.map((e) => {
                const loc = locate(e);
                return (
                  <li key={e.id}>
                    <Link href={loc.href} className="card card-hover block p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-aqua-700">
                        {CONTENT_TYPES[e.type].label} • {loc.where}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-brand">{e.title}</p>
                      {e.summary && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{e.summary}</p>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
