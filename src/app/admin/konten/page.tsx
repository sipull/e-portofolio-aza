import Link from "next/link";
import { EntryTable } from "@/components/admin/EntryTable";
import { Icon } from "@/components/site/Icon";
import { requireAdminPage } from "@/lib/auth";
import { listEntries, type EntryFilter } from "@/lib/data";
import { CONTENT_TYPES, CONTENT_TYPE_KEYS, TYPE_GROUPS, isContentType } from "@/lib/types";

export const dynamic = "force-dynamic";

type SP = { type?: string; cycle?: string; status?: string; access?: string; q?: string };

export default async function KontenListPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const f: EntryFilter = {};
  if (sp.type && isContentType(sp.type)) f.type = sp.type;
  const cyc = Number(sp.cycle);
  if (sp.cycle && Number.isInteger(cyc) && cyc >= 1 && cyc <= 4) f.cycle = cyc;
  if (sp.status === "published" || sp.status === "draft") f.status = sp.status;
  if (sp.access === "public" || sp.access === "private") f.access = sp.access;
  if (sp.q?.trim()) f.q = sp.q.trim().slice(0, 100);

  const entries = await listEntries(f);
  const filtered = Boolean(f.type || f.cycle || f.status || f.access || f.q);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-brand">Kelola Konten</h1>
          <p className="text-ink-soft">{entries.length} entri{filtered ? " (terfilter)" : ""}.</p>
        </div>
        <Link href={`/admin/konten/baru${f.type ? `?type=${f.type}${f.cycle ? `&cycle=${f.cycle}` : ""}` : ""}`} className="btn btn-sun btn-sm">
          <Icon name="plus" className="h-4 w-4" /> Tambah konten
        </Link>
      </header>

      <form method="get" className="card grid gap-3 p-4 md:grid-cols-[1.4fr_1fr_0.7fr_0.7fr_0.7fr_auto]" role="search">
        <div>
          <label htmlFor="q" className="sr-only">Cari</label>
          <input id="q" name="q" defaultValue={f.q ?? ""} placeholder="Cari judul, deskripsi, isi…" className="field" />
        </div>
        <div>
          <label htmlFor="type" className="sr-only">Jenis konten</label>
          <select id="type" name="type" defaultValue={f.type ?? ""} className="field">
            <option value="">Semua jenis</option>
            {TYPE_GROUPS.map((g) => (
              <optgroup key={g.key} label={g.label}>
                {CONTENT_TYPE_KEYS.filter((k) => CONTENT_TYPES[k].group === g.key).map((k) => (
                  <option key={k} value={k}>{CONTENT_TYPES[k].label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cycle" className="sr-only">Siklus</label>
          <select id="cycle" name="cycle" defaultValue={f.cycle ?? ""} className="field">
            <option value="">Semua siklus</option>
            {[1, 2, 3, 4].map((c) => <option key={c} value={c}>Siklus {c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="sr-only">Status</label>
          <select id="status" name="status" defaultValue={f.status ?? ""} className="field">
            <option value="">Semua status</option>
            <option value="published">Terbit</option>
            <option value="draft">Draf</option>
          </select>
        </div>
        <div>
          <label htmlFor="access" className="sr-only">Akses</label>
          <select id="access" name="access" defaultValue={f.access ?? ""} className="field">
            <option value="">Semua akses</option>
            <option value="public">Publik</option>
            <option value="private">Terbatas</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn btn-brand btn-sm"><Icon name="search" className="h-4 w-4" /> Saring</button>
          {filtered && <Link href="/admin/konten" className="btn btn-outline btn-sm">Reset</Link>}
        </div>
      </form>

      <EntryTable key={entries.map((e) => `${e.id}:${e.sortOrder}:${e.updatedAt}`).join("|")} entries={entries} />
    </div>
  );
}
