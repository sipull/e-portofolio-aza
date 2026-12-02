import Link from "next/link";
import { Icon } from "@/components/site/Icon";
import { LoginForm } from "@/components/admin/LoginForm";
import { AccessBadge, Alert, StatusBadge } from "@/components/admin/ui";
import { getSession } from "@/lib/auth";
import { dashboardStats, getSettings } from "@/lib/data";
import { mediaStats } from "@/lib/media";
import {
  CONTENT_TYPES,
  CONTENT_TYPE_KEYS,
  SUBMENUS,
  TYPE_GROUPS,
  formatBytes,
  formatDate,
  submenuLabel,
  type ContentTypeKey,
} from "@/lib/types";

export const dynamic = "force-dynamic";

const SUBMENU_TYPE: Record<string, ContentTypeKey> = {
  identitas: "produk",
  rancangan: "rancangan",
  materi: "materi",
  media: "media_ajar",
  asesmen: "asesmen",
  refleksi: "refleksi",
};

function Stat({ label, value, hint, tone }: { label: string; value: string | number; hint?: string; tone: string }) {
  return (
    <div className={`rounded-3xl border p-4 ${tone}`}>
      <p className="text-xs font-bold uppercase tracking-wider opacity-80">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold">{value}</p>
      {hint && <p className="mt-0.5 text-xs opacity-80">{hint}</p>}
    </div>
  );
}

export default async function AdminHome() {
  const session = await getSession();
  const s = await getSettings();
  if (!session) return <LoginForm siteName={s.siteName} />;

  const [stats, ms] = await Promise.all([dashboardStats(), mediaStats()]);
  const pct = stats.total ? Math.round((stats.complete / stats.total) * 100) : 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-brand">Dashboard</h1>
          <p className="text-ink-soft">Ringkasan konten e-portofolio berdasarkan data aktual di database.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/konten/baru" className="btn btn-sun btn-sm"><Icon name="plus" className="h-4 w-4" /> Tambah konten</Link>
          <Link href="/admin/konten" className="btn btn-brand btn-sm"><Icon name="layers" className="h-4 w-4" /> Kelola konten</Link>
          <Link href="/admin/pengaturan" className="btn btn-outline btn-sm"><Icon name="sliders" className="h-4 w-4" /> Pengaturan</Link>
          <Link href="/admin/backup" className="btn btn-outline btn-sm"><Icon name="archive" className="h-4 w-4" /> Backup & pemulihan</Link>
        </div>
      </header>

      {session.mustChangePassword && (
        <Alert kind="warn">
          Anda masih memakai kata sandi sementara. <Link href="/admin/pengaturan#kata-sandi" className="font-bold underline">Ganti kata sandi sekarang</Link> demi keamanan.
        </Alert>
      )}

      <section aria-label="Statistik" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Stat label="Seluruh entri" value={stats.total} tone="border-brand-200 bg-white text-brand" />
        <Stat label="Terbit" value={stats.published} tone="border-leaf-100 bg-leaf-50 text-leaf-700" />
        <Stat label="Draf" value={stats.draft} tone="border-sun-100 bg-sun-50 text-sun-600" />
        <Stat label="Terbatas" value={stats.priv} hint="hanya admin" tone="border-coral-100 bg-coral-50 text-coral-600" />
        <Stat label="Lengkap" value={`${stats.complete}/${stats.total}`} hint={`${pct}% terisi`} tone="border-aqua-100 bg-aqua-50 text-aqua-700" />
        <Stat label="Berkas" value={ms.count} hint={formatBytes(ms.bytes)} tone="border-brand-200 bg-white text-brand" />
      </section>

      <section aria-labelledby="h-jenis" className="card p-5 md:p-6">
        <h2 id="h-jenis" className="mb-4 text-xl font-semibold text-brand">Entri berdasarkan jenis konten</h2>
        <div className="space-y-5">
          {TYPE_GROUPS.map((g) => (
            <div key={g.key}>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-aqua-700">{g.label}</p>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {CONTENT_TYPE_KEYS.filter((k) => CONTENT_TYPES[k].group === g.key).map((k) => {
                  const def = CONTENT_TYPES[k];
                  const c = stats.byType[k] ?? { total: 0, published: 0, draft: 0, private: 0 };
                  return (
                    <li key={k} className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/40 p-3">
                      <Link href={`/admin/konten?type=${k}`} className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-sm"><Icon name={def.icon} className="h-5 w-5" /></span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{def.label}</span>
                          <span className="block text-xs text-ink-soft">{c.total} entri • {c.published} terbit{c.draft ? ` • ${c.draft} draf` : ""}</span>
                        </span>
                      </Link>
                      <Link href={`/admin/konten/baru?type=${k}`} aria-label={`Tambah ${def.label}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sun text-ink transition hover:scale-110">
                        <Icon name="plus" className="h-4 w-4" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {(["uts", "uas"] as const).map((page) => (
        <section key={page} aria-labelledby={`h-${page}`} className="card p-5 md:p-6">
          <h2 id={`h-${page}`} className="mb-1 text-xl font-semibold text-brand">
            Ringkasan {page.toUpperCase()} {page === "uts" ? "— Siklus 1" : "— Siklus 2, 3, dan 4"}
          </h2>
          <p className="mb-4 text-sm text-ink-soft">Jumlah entri (terbit/total) per submenu pada produk terpilih tiap siklus.</p>
          <div className="space-y-4">
            {stats.cycles
              .filter((c) => (page === "uts" ? c.cycle === 1 : c.cycle > 1))
              .map((c) => (
                <div key={c.cycle} className="rounded-2xl border border-brand-100 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">
                      <span className="chip mr-2">Siklus {c.cycle}</span>
                      {c.product ? c.product.title : <span className="italic text-ink-soft">Produk terpilih belum dibuat</span>}
                    </p>
                    {c.product ? (
                      <Link href={`/admin/konten/${c.product.id}`} className="btn btn-outline btn-sm"><Icon name="edit" className="h-4 w-4" /> Ubah identitas</Link>
                    ) : (
                      <Link href={`/admin/konten/baru?type=produk&cycle=${c.cycle}`} className="btn btn-sun btn-sm"><Icon name="plus" className="h-4 w-4" /> Buat produk</Link>
                    )}
                  </div>
                  <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
                    {SUBMENUS[page].map((m) => {
                      const n = c.counts[m.key] ?? { total: 0, published: 0 };
                      const type = SUBMENU_TYPE[m.key];
                      return (
                        <li key={m.key}>
                          <Link
                            href={`/admin/konten?cycle=${c.cycle}&type=${type}`}
                            title={m.label}
                            className={`flex flex-col rounded-xl border px-3 py-2 text-xs transition hover:-translate-y-0.5 ${
                              n.published > 0 ? "border-leaf-100 bg-leaf-50 text-leaf-700" : "border-brand-100 bg-brand-50/50 text-ink-soft"
                            }`}
                          >
                            <span className="font-semibold">{m.short}</span>
                            <span className="font-display text-lg font-semibold">{n.published}/{n.total}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
          </div>
        </section>
      ))}

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="h-perhatian" className="card p-5 md:p-6">
          <h2 id="h-perhatian" className="mb-3 text-xl font-semibold text-brand">Perlu dilengkapi</h2>
          {stats.incompleteList.length === 0 ? (
            <Alert kind="success">Seluruh entri sudah dianggap lengkap.</Alert>
          ) : (
            <ul className="divide-y divide-brand-100">
              {stats.incompleteList.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{e.title}</p>
                    <p className="truncate text-xs text-ink-soft">{CONTENT_TYPES[e.type].label}{e.cycle ? ` • Siklus ${e.cycle}` : ""}</p>
                  </div>
                  <Link href={`/admin/konten/${e.id}`} className="btn btn-outline btn-sm shrink-0">Lengkapi</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="h-terbaru" className="card p-5 md:p-6">
          <h2 id="h-terbaru" className="mb-3 text-xl font-semibold text-brand">Konten terbaru</h2>
          {stats.recent.length === 0 ? (
            <p className="text-sm italic text-ink-soft">Belum ada konten.</p>
          ) : (
            <ul className="divide-y divide-brand-100">
              {stats.recent.map((e) => (
                <li key={e.id} className="py-2.5">
                  <Link href={`/admin/konten/${e.id}`} className="block rounded-lg hover:bg-brand-50/60">
                    <p className="truncate text-sm font-semibold text-brand">{e.title}</p>
                    <p className="text-xs text-ink-soft">
                      {CONTENT_TYPES[e.type].label} • {submenuLabel(e.page, e.submenu)} • {formatDate(e.updatedAt)}
                    </p>
                    <div className="mt-1 flex gap-1.5"><StatusBadge status={e.status} /><AccessBadge access={e.access} /></div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
