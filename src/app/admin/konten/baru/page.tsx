import Link from "next/link";
import { EntryForm, type ProductOption } from "@/components/admin/EntryForm";
import { Icon } from "@/components/site/Icon";
import { requireAdminPage } from "@/lib/auth";
import { listEntries } from "@/lib/data";
import {
  CONTENT_TYPES,
  CONTENT_TYPE_KEYS,
  SUBMENUS,
  TYPE_GROUPS,
  emptyData,
  isContentType,
  pageForCycle,
  type PageKey,
} from "@/lib/types";

export const dynamic = "force-dynamic";

type SP = { type?: string; cycle?: string; page?: string; submenu?: string };

export default async function NewEntryPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdminPage();
  const sp = await searchParams;

  if (!sp.type || !isContentType(sp.type)) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-3xl font-semibold text-brand">Tambah Konten</h1>
          <p className="text-ink-soft">Pilih jenis konten. Field pada form mengikuti jenis yang dipilih.</p>
        </header>
        {TYPE_GROUPS.map((g) => (
          <section key={g.key} aria-label={g.label}>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-aqua-700">{g.label}</h2>
            <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {CONTENT_TYPE_KEYS.filter((k) => CONTENT_TYPES[k].group === g.key).map((k) => {
                const d = CONTENT_TYPES[k];
                return (
                  <li key={k}>
                    <Link href={`/admin/konten/baru?type=${k}${sp.cycle ? `&cycle=${sp.cycle}` : ""}`} className="card card-hover flex h-full gap-3 p-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-aqua-50 text-aqua-700"><Icon name={d.icon} className="h-5 w-5" /></span>
                      <span>
                        <span className="block font-display text-lg font-semibold text-brand">{d.label}</span>
                        <span className="block text-sm leading-snug text-ink-soft">{d.description}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    );
  }

  const def = CONTENT_TYPES[sp.type];
  const cycleIn = Number(sp.cycle);
  const cycle = Number.isInteger(cycleIn) && cycleIn >= 1 && cycleIn <= 4 ? cycleIn : null;

  let page: PageKey = def.pages[0];
  let cyc: number | null = null;
  if (def.cycle === "required") {
    cyc = cycle ?? (def.group === "beranda" ? null : 1);
    page = def.group === "beranda" ? "beranda" : pageForCycle(cyc ?? 1);
  } else if (def.cycle === "optional") {
    page = sp.page && (def.pages as string[]).includes(sp.page) ? (sp.page as PageKey) : def.pages[0];
    cyc = page === "uts" ? 1 : page === "uas" ? (cycle && cycle > 1 ? cycle : 2) : null;
  }
  const submenu =
    def.fixedSubmenu ??
    (sp.submenu && SUBMENUS[page].some((s) => s.key === sp.submenu) ? sp.submenu : def.cycle === "optional" ? (page === "beranda" ? "video" : null) : SUBMENUS[page][0].key);

  const products: ProductOption[] = (await listEntries({ type: "produk" })).map((p) => ({
    id: p.id,
    title: p.title,
    cycle: p.cycle,
    selected: p.data.terpilih === "ya",
  }));

  return (
    <EntryForm
      typeKey={sp.type}
      products={products}
      initial={{
        title: "",
        summary: "",
        page,
        submenu,
        cycle: cyc,
        productId: null,
        status: "published",
        access: "public",
        data: emptyData(def),
      }}
    />
  );
}
