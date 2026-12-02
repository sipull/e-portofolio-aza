import Link from "next/link";
import { EmptyState } from "./EmptyState";
import { EntryView, PrivateBadge } from "./EntryView";
import { ImageGallery } from "./ImageGallery";
import { Icon } from "./Icon";
import { RichText } from "./RichText";
import type { CycleBundle } from "@/lib/data";
import { SUBMENUS, entryCompleteness, isFilled, type EntryRecord, type FileRef, type IconName } from "@/lib/types";

type Page = "uts" | "uas";

export function hrefFor(page: Page, menu: string, cycle: number): string {
  const q = new URLSearchParams({ menu });
  if (page === "uas") q.set("siklus", String(cycle));
  return `/${page}?${q.toString()}#ruang-kerja`;
}

/** Tab 6 submenu: konteks siklus dipertahankan saat berpindah submenu. */
export function SubmenuTabs({ page, active, cycle }: { page: Page; active: string; cycle: number }) {
  return (
    <nav aria-label="Submenu" className="-mx-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
      <ol className="flex min-w-max gap-2 md:grid md:min-w-0 md:grid-cols-6">
        {SUBMENUS[page].map((s, i) => {
          const on = s.key === active;
          return (
            <li key={s.key} className="md:min-w-0">
              <Link
                href={hrefFor(page, s.key, cycle)}
                scroll={false}
                aria-current={on ? "page" : undefined}
                title={s.label}
                className={`flex h-full min-w-[8.5rem] flex-col items-center gap-1.5 rounded-2xl border-2 px-3 py-3 text-center text-sm font-semibold transition md:min-w-0 ${
                  on
                    ? "border-brand bg-brand text-white shadow-md"
                    : "border-brand-100 bg-white text-ink hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50"
                }`}
              >
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${on ? "bg-white/20" : "bg-aqua-50 text-aqua-700"}`}>
                  <Icon name={s.icon as IconName} className="h-5 w-5" />
                </span>
                <span className="text-[0.7rem] font-bold uppercase tracking-wider opacity-80">Submenu {i + 1}</span>
                <span className="leading-tight">{s.short}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Pemilih siklus (UAS): submenu yang sedang dibuka dipertahankan. */
export function CycleTabs({ cycles, active, menu }: { cycles: number[]; active: number; menu: string }) {
  return (
    <div role="tablist" aria-label="Pilih siklus" className="inline-flex flex-wrap gap-1.5 rounded-full border border-brand-100 bg-white p-1.5 shadow-sm">
      {cycles.map((c) => {
        const on = c === active;
        return (
          <Link
            key={c}
            role="tab"
            aria-selected={on}
            href={hrefFor("uas", menu, c)}
            scroll={false}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${
              on ? "bg-sun text-ink shadow-[0_3px_0_var(--sun-600)]" : "text-ink hover:bg-sun-100"
            }`}
          >
            Siklus {c}
          </Link>
        );
      })}
    </div>
  );
}

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const asFile = (v: unknown): FileRef | null =>
  v && typeof v === "object" && typeof (v as FileRef).url === "string" ? (v as FileRef) : null;

const FACTS: { key: string; label: string; icon: IconName; tone: string }[] = [
  { key: "kelas", label: "Kelas", icon: "school", tone: "bg-brand-50 text-brand" },
  { key: "fase", label: "Fase", icon: "layers", tone: "bg-aqua-50 text-aqua-700" },
  { key: "mataPelajaran", label: "Mata pelajaran", icon: "book", tone: "bg-leaf-50 text-leaf-700" },
  { key: "topik", label: "Topik", icon: "bulb", tone: "bg-sun-50 text-sun-600" },
  { key: "model", label: "Model pembelajaran", icon: "compass", tone: "bg-coral-50 text-coral-600" },
  { key: "pendekatan", label: "Pendekatan", icon: "sprout", tone: "bg-brand-50 text-brand" },
];

export function ProductIdentity({ entry, admin }: { entry: EntryRecord; admin: boolean }) {
  const cover = asFile(entry.data.cover);
  const done = entryCompleteness(entry).complete;
  return (
    <article className="card overflow-hidden">
      <div className="grid gap-0 md:grid-cols-[1fr_1.1fr]">
        <div className="p-5 md:p-7">
          <p className="chip mb-3">Produk terpilih • Siklus {entry.cycle}</p>
          <h3 className="break-words text-2xl font-semibold text-brand md:text-3xl">{entry.title}</h3>
          {admin && entry.access === "private" && <div className="mt-2"><PrivateBadge /></div>}
          {entry.summary ? (
            <p className="mt-3 whitespace-pre-line leading-relaxed">{entry.summary}</p>
          ) : (
            <p className="mt-3 text-sm italic text-ink-soft">Deskripsi produk belum dilengkapi.</p>
          )}
          {isFilled(entry.data.tujuan) ? (
            <section className="mt-5 border-l-4 border-aqua pl-4">
              <h4 className="mb-1 font-display text-lg font-semibold text-brand-700">Tujuan pembelajaran</h4>
              <RichText text={str(entry.data.tujuan)} />
            </section>
          ) : (
            <p className="mt-5 text-sm italic text-ink-soft">Tujuan pembelajaran belum dilengkapi.</p>
          )}
        </div>
        <div className="border-t border-brand-100 bg-brand-50/50 p-5 md:border-l md:border-t-0 md:p-7">
          {cover && (
            <div className="mb-4">
              <ImageGallery images={[{ url: cover.url, alt: cover.alt || `Sampul produk: ${entry.title}` }]} />
            </div>
          )}
          <dl className="grid gap-3 sm:grid-cols-2">
            {FACTS.map((f) => (
              <div key={f.key} className="flex items-start gap-3 rounded-2xl bg-white p-3 shadow-sm">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${f.tone}`}>
                  <Icon name={f.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{f.label}</dt>
                  <dd className="break-words text-sm font-semibold text-ink">
                    {isFilled(entry.data[f.key]) ? str(entry.data[f.key]) : <span className="font-normal italic text-ink-soft">Belum dilengkapi</span>}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {!done && (
        <p className="border-t border-sun-100 bg-sun-50 px-5 py-3 text-sm text-ink-soft md:px-7">
          Identitas produk ini masih dalam proses pelengkapan.
        </p>
      )}
    </article>
  );
}

/** Panel isi untuk satu siklus + satu submenu — dipakai bersama oleh UTS dan UAS. */
export function Workspace({
  page,
  cycle,
  menu,
  bundle,
  admin,
}: {
  page: Page;
  cycle: number;
  menu: string;
  bundle: CycleBundle;
  admin: boolean;
}) {
  const sub = SUBMENUS[page].find((s) => s.key === menu) ?? SUBMENUS[page][0];
  const list = bundle.bySubmenu[sub.key] ?? [];

  return (
    <section id="ruang-kerja" aria-labelledby="judul-panel" className="scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-aqua-700">
            Siklus {cycle} • {page.toUpperCase()}
          </p>
          <h2 id="judul-panel" className="text-2xl font-semibold text-brand md:text-3xl">
            {sub.label}
          </h2>
        </div>
        {bundle.product && sub.key !== "identitas" && (
          <p className="chip max-w-full">
            <Icon name="idcard" className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Produk: {bundle.product.title}</span>
          </p>
        )}
      </div>

      {!bundle.product ? (
        <EmptyState
          icon="idcard"
          title={`Produk terpilih Siklus ${cycle} belum tersedia`}
          description="Identitas produk terpilih untuk siklus ini belum dipublikasikan, sehingga materi, media, asesmen, dan refleksi terkait belum dapat ditampilkan."
        />
      ) : sub.key === "identitas" ? (
        <div className="space-y-5">
          <ProductIdentity entry={bundle.product} admin={admin} />
          {list.map((e) => (
            <EntryView key={e.id} entry={e} admin={admin} />
          ))}
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={sub.icon}
          title="Belum dilengkapi"
          description={`${sub.label} untuk produk terpilih Siklus ${cycle} belum tersedia.`}
        />
      ) : (
        <div className="space-y-5">
          {list.map((e) => (
            <EntryView key={e.id} entry={e} admin={admin} />
          ))}
        </div>
      )}
    </section>
  );
}
