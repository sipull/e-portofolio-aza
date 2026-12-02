"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/site/Icon";
import { CONTENT_TYPES, PAGES, entryCompleteness, formatDate, submenuLabel, type EntryRecord } from "@/lib/types";
import { sendJson } from "./client-api";
import { AccessBadge, Alert, ConfirmDialog, Spinner, StatusBadge } from "./ui";

export function EntryTable({ entries }: { entries: EntryRecord[] }) {
  const router = useRouter();
  const [items, setItems] = useState(entries);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [del, setDel] = useState<EntryRecord | null>(null);
  const [delBusy, setDelBusy] = useState(false);

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const prev = items;
    setItems(next);
    setMsg(null);
    const r = await sendJson("/api/entries/reorder", "POST", { ids: next.map((e) => e.id) });
    if (!r.ok) {
      setItems(prev);
      setMsg({ kind: "error", text: r.error });
    } else {
      setMsg({ kind: "success", text: "Urutan disimpan." });
      router.refresh();
    }
  }

  async function toggleStatus(e: EntryRecord) {
    setBusyId(e.id);
    setMsg(null);
    const status = e.status === "published" ? "draft" : "published";
    const r = await sendJson<{ entry: EntryRecord }>(`/api/entries/${e.id}`, "PATCH", { status });
    setBusyId(null);
    if (!r.ok) return setMsg({ kind: "error", text: r.error });
    setItems((list) => list.map((x) => (x.id === e.id ? r.data.entry : x)));
    setMsg({ kind: "success", text: `“${e.title}” sekarang ${status === "published" ? "terbit" : "berstatus draf"}.` });
    router.refresh();
  }

  async function confirmDelete() {
    if (!del) return;
    setDelBusy(true);
    const r = await sendJson(`/api/entries/${del.id}`, "DELETE");
    setDelBusy(false);
    if (!r.ok) {
      setDel(null);
      return setMsg({ kind: "error", text: r.error });
    }
    setItems((list) => list.filter((x) => x.id !== del.id));
    setMsg({ kind: "success", text: `“${del.title}” dihapus.` });
    setDel(null);
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-brand-200 bg-white p-10 text-center">
        <p className="font-display text-lg font-semibold text-brand-700">Tidak ada konten yang cocok</p>
        <p className="mt-1 text-sm text-ink-soft">Ubah filter atau tambahkan konten baru.</p>
        <Link href="/admin/konten/baru" className="btn btn-sun btn-sm mt-4"><Icon name="plus" className="h-4 w-4" /> Tambah konten</Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <p className="text-xs text-ink-soft">Tombol panah mengatur urutan tampil pada daftar yang sedang ditampilkan.</p>
      <ul className="space-y-2.5">
        {items.map((e, i) => {
          const def = CONTENT_TYPES[e.type];
          const c = entryCompleteness(e);
          return (
            <li key={e.id} className="card flex flex-wrap items-center gap-3 p-3 pr-4 md:flex-nowrap">
              <div className="flex shrink-0 flex-col">
                <button type="button" aria-label={`Naikkan “${e.title}”`} onClick={() => move(i, -1)} disabled={i === 0} className="grid h-7 w-8 place-items-center rounded-lg text-brand hover:bg-brand-50 disabled:opacity-30">
                  <Icon name="up" className="h-4 w-4" />
                </button>
                <button type="button" aria-label={`Turunkan “${e.title}”`} onClick={() => move(i, 1)} disabled={i === items.length - 1} className="grid h-7 w-8 place-items-center rounded-lg text-brand hover:bg-brand-50 disabled:opacity-30">
                  <Icon name="down" className="h-4 w-4" />
                </button>
              </div>
              <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-2xl bg-aqua-50 text-aqua-700 sm:grid">
                <Icon name={def.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/konten/${e.id}`} className="block truncate font-semibold text-brand hover:underline">{e.title}</Link>
                <p className="truncate text-xs text-ink-soft">
                  {def.label} • {PAGES[e.page].label}
                  {e.submenu ? ` • ${submenuLabel(e.page, e.submenu)}` : ""}
                  {e.cycle ? ` • Siklus ${e.cycle}` : ""} • diubah {formatDate(e.updatedAt)}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <StatusBadge status={e.status} />
                  <AccessBadge access={e.access} />
                  <span className={`chip ${c.complete ? "border-leaf-100 bg-leaf-50 text-leaf-700" : "border-sun-100 bg-sun-50 text-sun-600"}`}>
                    {c.complete ? "Lengkap" : `Belum lengkap ${c.filled}/${c.total}`}
                  </span>
                  {e.type === "produk" && e.data.terpilih === "ya" && <span className="chip border-sun-100 bg-sun-100 text-ink">★ Terpilih</span>}
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1.5">
                <button type="button" onClick={() => toggleStatus(e)} disabled={busyId === e.id} className="btn btn-outline btn-sm" title={e.status === "published" ? "Jadikan draf" : "Terbitkan"}>
                  {busyId === e.id ? <Spinner /> : <Icon name={e.status === "published" ? "eye" : "upload"} className="h-4 w-4" />}
                  <span className="hidden xl:inline">{e.status === "published" ? "Jadikan draf" : "Terbitkan"}</span>
                </button>
                <Link href={`/admin/konten/${e.id}`} className="btn btn-brand btn-sm"><Icon name="edit" className="h-4 w-4" /> Ubah</Link>
                <button type="button" onClick={() => setDel(e)} className="btn btn-danger btn-sm" aria-label={`Hapus “${e.title}”`}>
                  <Icon name="trash" className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <ConfirmDialog
        open={del !== null}
        title="Hapus konten ini?"
        message={<>“{del?.title}” akan dihapus permanen. Konten lain yang dikaitkan dengan entri ini (bila produk) tidak ikut terhapus, tetapi tidak akan tampil sampai dikaitkan ulang.</>}
        confirmLabel="Ya, hapus"
        busy={delBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDel(null)}
      />
    </div>
  );
}
