import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/site/Icon";
import { PageHero } from "@/components/site/PageHero";
import { CycleTabs, SubmenuTabs, Workspace, hrefFor } from "@/components/site/Workspace";
import { pageImage, pageImageAlt } from "@/components/site/page-image";
import { isAdminViewer } from "@/lib/auth";
import { getCycleBundle, getSettings } from "@/lib/data";
import { CYCLE_PAGES, SUBMENUS, isFilled } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "UAS — Produk Terpilih Siklus 2, 3, dan 4" };

export default async function UasPage({ searchParams }: { searchParams: Promise<{ menu?: string; siklus?: string }> }) {
  const sp = await searchParams;
  const cycles = CYCLE_PAGES.uas;
  const menu = SUBMENUS.uas.some((m) => m.key === sp.menu) ? (sp.menu as string) : "identitas";
  const cycle = cycles.includes(Number(sp.siklus)) ? Number(sp.siklus) : cycles[0];
  const [admin, s] = await Promise.all([isAdminViewer(), getSettings()]);
  const bundles = await Promise.all(cycles.map((c) => getCycleBundle(c, admin)));
  const active = bundles[cycles.indexOf(cycle)];

  return (
    <>
      <PageHero
        eyebrow="Ujian Akhir Semester • Siklus 2, 3, dan 4"
        title="Tiga Siklus, Tiga Produk Terbaik"
        subtitle="Satu produk terbaik dari setiap siklus. Bandingkan ketiganya, lalu pilih siklus dan submenu untuk menelusuri dokumen, materi, media, asesmen, dan refleksinya."
        image={pageImage(s, "imageUasHero", "/images/uas.jpg")}
        imageAlt={pageImageAlt(s, "imageUasHero", "Suasana praktik pembelajaran di kelas")}
      />

      <div className="mx-auto max-w-6xl space-y-10 px-5 pb-28 pt-4">
        {/* Perbandingan tiga siklus */}
        <section aria-labelledby="bandingkan">
          <h2 id="bandingkan" className="mb-4 text-2xl font-semibold text-brand">Perbandingan Tiga Siklus</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {bundles.map((b) => {
              const on = b.cycle === cycle;
              const d = b.product?.data ?? {};
              return (
                <li key={b.cycle}>
                  <Link
                    href={hrefFor("uas", menu, b.cycle)}
                    scroll={false}
                    aria-current={on ? "true" : undefined}
                    className={`card card-hover flex h-full flex-col p-5 ${on ? "!border-brand ring-4 ring-brand/15" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`grid h-11 w-11 place-items-center rounded-2xl font-display text-xl font-bold ${on ? "bg-sun text-ink" : "bg-brand-50 text-brand"}`}>
                        {b.cycle}
                      </span>
                      {on && <span className="chip">Sedang dibuka</span>}
                    </div>
                    <h3 className="mt-3 text-lg font-semibold leading-snug text-brand">
                      {b.product ? b.product.title : `Produk Siklus ${b.cycle} belum tersedia`}
                    </h3>
                    <dl className="mt-3 space-y-1 text-sm">
                      {[
                        ["Kelas", d.kelas],
                        ["Mata pelajaran", d.mataPelajaran],
                        ["Topik", d.topik],
                      ].map(([k, v]) => (
                        <div key={String(k)} className="flex gap-2">
                          <dt className="w-28 shrink-0 text-ink-soft">{String(k)}</dt>
                          <dd className="min-w-0 break-words font-medium">
                            {isFilled(v) ? String(v) : <span className="font-normal italic text-ink-soft">Belum dilengkapi</span>}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Kelengkapan submenu">
                      {SUBMENUS.uas.map((m) => {
                        const has = m.key === "identitas" ? Boolean(b.product) : (b.bySubmenu[m.key]?.length ?? 0) > 0;
                        return (
                          <li
                            key={m.key}
                            title={`${m.label}: ${has ? "tersedia" : "belum dilengkapi"}`}
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[0.68rem] font-semibold ${
                              has ? "bg-leaf-100 text-leaf-700" : "bg-brand-50 text-ink-soft"
                            }`}
                          >
                            <Icon name={has ? "check" : m.icon} className="h-3 w-3" /> {m.short.split(" ")[0]}
                          </li>
                        );
                      })}
                    </ul>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Pemilih siklus + submenu */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-bold uppercase tracking-wider text-aqua-700">Pilih siklus</span>
            <CycleTabs cycles={cycles} active={cycle} menu={menu} />
          </div>
          <SubmenuTabs page="uas" active={menu} cycle={cycle} />
        </div>

        <Workspace page="uas" cycle={cycle} menu={menu} bundle={active} admin={admin} />
      </div>
    </>
  );
}
