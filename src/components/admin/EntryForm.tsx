"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/site/Icon";
import { RichText } from "@/components/site/RichText";
import {
  CONTENT_TYPES,
  PAGES,
  SUBMENUS,
  emptyData,
  hrefForCycle,
  pageForCycle,
  type ContentTypeKey,
  type EntryAccess,
  type EntryRecord,
  type EntryStatus,
  type FieldDef,
  type FileRef,
  type PageKey,
} from "@/lib/types";
import { sendJson } from "./client-api";
import { FileField } from "./FileField";
import { Alert, ConfirmDialog, Field, Spinner } from "./ui";

export interface FormInitial {
  id?: number;
  title: string;
  summary: string;
  page: PageKey;
  submenu: string | null;
  cycle: number | null;
  productId: number | null;
  status: EntryStatus;
  access: EntryAccess;
  data: Record<string, unknown>;
}
export interface ProductOption {
  id: number;
  title: string;
  cycle: number | null;
  selected: boolean;
}

type Base = Omit<FormInitial, "data" | "id">;

function RichEditor({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  function wrap(before: string, after = before, placeholder = "teks") {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const sel = value.slice(a, b) || placeholder;
    onChange(value.slice(0, a) + before + sel + after + value.slice(b));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + before.length, a + before.length + sel.length);
    });
  }
  function linePrefix(prefix: string) {
    const el = ref.current;
    if (!el) return;
    const a = el.selectionStart;
    const start = value.lastIndexOf("\n", a - 1) + 1;
    onChange(value.slice(0, start) + prefix + value.slice(start));
    requestAnimationFrame(() => el.focus());
  }
  function handleTool(action: string) {
    if (action === "b") wrap("**");
    else if (action === "i") wrap("*");
    else if (action === "h") linePrefix("## ");
    else if (action === "list") linePrefix("- ");
    else if (action === "num") linePrefix("1. ");
    else if (action === "link") wrap("[", "](https://)", "teks tautan");
    else if (action === "table") onChange(`${value}${value ? "\n\n" : ""}| Aspek | Skor 1 | Skor 2 |\n| --- | --- | --- |\n| … | … | … |`);
  }
  const tools = [
    { action: "b", label: "B", title: "Tebal" },
    { action: "i", label: "I", title: "Miring" },
    { action: "h", label: "H", title: "Judul bagian" },
    { action: "list", label: "•", title: "Daftar poin" },
    { action: "num", label: "1.", title: "Daftar bernomor" },
    { action: "link", label: "Tautan", title: "Sisipkan tautan" },
    { action: "table", label: "Tabel", title: "Sisipkan tabel" },
  ];
  return (
    <div className="rounded-2xl border-[1.5px] border-brand-200 bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-brand-100 bg-brand-50/60 p-1.5">
        {tools.map((t) => (
          <button key={t.label} type="button" title={t.title} aria-label={t.title} onClick={() => handleTool(t.action)} className="rounded-lg px-2.5 py-1 text-xs font-bold text-brand hover:bg-white">
            {t.label}
          </button>
        ))}
        <button type="button" onClick={() => setPreview((p) => !p)} aria-pressed={preview} className="ml-auto rounded-lg px-2.5 py-1 text-xs font-bold text-aqua-700 hover:bg-white">
          {preview ? "Sunting" : "Pratinjau"}
        </button>
      </div>
      {preview ? (
        <div className="min-h-[9rem] p-4">{value.trim() ? <RichText text={value} /> : <p className="text-sm italic text-ink-soft">Belum ada isi.</p>}</div>
      ) : (
        <textarea
          id={id}
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={8}
          maxLength={40000}
          className="block w-full resize-y rounded-b-2xl bg-white p-3.5 text-sm leading-relaxed outline-none focus:bg-brand-50/30"
          placeholder="Tulis di sini. Mendukung **tebal**, *miring*, daftar (- poin), judul (## judul), dan tabel."
        />
      )}
    </div>
  );
}

export function EntryForm({
  typeKey,
  initial,
  products,
}: {
  typeKey: ContentTypeKey;
  initial: FormInitial;
  products: ProductOption[];
}) {
  const def = CONTENT_TYPES[typeKey];
  const router = useRouter();
  const editing = initial.id !== undefined;

  const initBase: Base = {
    title: initial.title,
    summary: initial.summary,
    page: initial.page,
    submenu: initial.submenu,
    cycle: initial.cycle,
    productId: initial.productId,
    status: initial.status,
    access: initial.access,
  };
  const initData = { ...emptyData(def), ...initial.data };

  const [base, setBase] = useState<Base>(initBase);
  const [data, setData] = useState<Record<string, unknown>>(initData);
  const [saved, setSaved] = useState(JSON.stringify({ base: initBase, data: initData }));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [delBusy, setDelBusy] = useState(false);

  const dirty = JSON.stringify({ base, data }) !== saved;

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = <K extends keyof Base>(k: K, v: Base[K]) => setBase((b) => ({ ...b, [k]: v }));
  const setField = (k: string, v: unknown) => setData((d) => ({ ...d, [k]: v }));

  function changeCycle(c: number | null) {
    setBase((b) => ({ ...b, cycle: c, productId: null, page: def.cycle === "required" && c ? (def.group === "beranda" ? "beranda" : pageForCycle(c)) : b.page }));
  }
  function changePage(p: PageKey) {
    setBase((b) => ({
      ...b,
      page: p,
      submenu: p === "beranda" ? "video" : null,
      cycle: p === "uts" ? 1 : p === "uas" ? (b.cycle && b.cycle > 1 ? b.cycle : 2) : null,
      productId: null,
    }));
  }

  const effectiveCycle = base.page === "uts" ? 1 : base.cycle;
  const showProduct = def.linksProduct && (def.cycle === "required" || base.page === "uts" || base.page === "uas");
  const productOptions = products.filter((p) => p.cycle === effectiveCycle && p.id !== initial.id);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!base.title.trim()) return setMsg({ kind: "error", text: `${def.titleLabel} wajib diisi.` });
    if (def.cycle === "required" && !base.cycle) return setMsg({ kind: "error", text: "Siklus PPL wajib dipilih." });
    setBusy(true);
    const payload = { type: typeKey, ...base, data };
    const r = editing
      ? await sendJson<{ entry: EntryRecord }>(`/api/entries/${initial.id}`, "PATCH", payload)
      : await sendJson<{ entry: EntryRecord }>("/api/entries", "POST", payload);
    setBusy(false);
    if (!r.ok) return setMsg({ kind: "error", text: r.error });
    const e2 = r.data.entry;
    if (!editing) {
      router.replace(`/admin/konten/${e2.id}?baru=1`);
      return;
    }
    const nb: Base = { title: e2.title, summary: e2.summary, page: e2.page, submenu: e2.submenu, cycle: e2.cycle, productId: e2.productId, status: e2.status, access: e2.access };
    const nd = { ...emptyData(def), ...e2.data };
    setBase(nb);
    setData(nd);
    setSaved(JSON.stringify({ base: nb, data: nd }));
    setMsg({ kind: "success", text: "Perubahan berhasil disimpan ke database." });
    router.refresh();
  }

  function cancelChanges() {
    setBase(JSON.parse(saved).base);
    setData(JSON.parse(saved).data);
    setMsg({ kind: "success", text: "Perubahan yang belum disimpan dibatalkan." });
  }

  async function remove() {
    setDelBusy(true);
    const r = await sendJson(`/api/entries/${initial.id}`, "DELETE");
    setDelBusy(false);
    if (!r.ok) {
      setConfirmDel(false);
      return setMsg({ kind: "error", text: r.error });
    }
    setSaved(JSON.stringify({ base, data })); // hindari peringatan keluar
    router.replace("/admin/konten");
    router.refresh();
  }

  function renderField(f: FieldDef) {
    const id = `f-${f.key}`;
    const v = data[f.key];
    switch (f.kind) {
      case "text":
      case "url":
      case "number":
        return (
          <input
            id={id}
            type={f.kind === "url" ? "url" : f.kind === "number" ? "number" : "text"}
            className="field"
            value={v === null || v === undefined ? "" : String(v)}
            placeholder={f.placeholder}
            maxLength={f.kind === "url" ? 1000 : (f.maxLength ?? 300)}
            onChange={(e) => setField(f.key, f.kind === "number" ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value)}
          />
        );
      case "textarea":
        return <textarea id={id} rows={4} className="field" value={String(v ?? "")} maxLength={f.maxLength ?? 5000} placeholder={f.placeholder} onChange={(e) => setField(f.key, e.target.value)} />;
      case "richtext":
        return <RichEditor id={id} value={String(v ?? "")} onChange={(t) => setField(f.key, t)} />;
      case "select":
        return (
          <select id={id} className="field" value={String(v ?? "")} onChange={(e) => setField(f.key, e.target.value)}>
            {(f.options ?? []).map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        );
      case "image":
      case "file":
        return <FileField label={f.label} accept={f.accept ?? (f.kind === "image" ? "image" : "any")} value={(v as FileRef | null) ?? null} onChange={(x) => setField(f.key, x)} help={f.help} />;
      case "files":
        return <FileField label={f.label} accept={f.accept ?? "any"} multiple value={(v as FileRef[]) ?? []} onChange={(x) => setField(f.key, x ?? [])} help={f.help} />;
    }
  }

  const placementText =
    def.cycle === "required"
      ? `Halaman ${PAGES[base.cycle ? (def.group === "beranda" ? "beranda" : pageForCycle(base.cycle)) : "uts"].label}${def.fixedSubmenu ? ` • submenu ${SUBMENUS[base.cycle && pageForCycle(base.cycle) === "uas" ? "uas" : "uts"].find((s) => s.key === def.fixedSubmenu)?.label ?? def.fixedSubmenu}` : ""}`
      : null;

  const viewHref =
    editing && base.status === "published"
      ? base.page === "uts" || base.page === "uas"
        ? `${hrefForCycle(base.cycle ?? 1, base.submenu ?? "identitas")}#ruang-kerja`
        : base.page === "beranda"
          ? "/"
          : `${PAGES[base.page].href}${base.submenu ? `#bagian-${base.submenu}` : ""}`
      : null;

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-aqua-700">{editing ? "Ubah konten" : "Konten baru"} • {def.label}</p>
          <h1 className="text-3xl font-semibold text-brand">{editing ? initial.title || def.label : `Tambah ${def.label}`}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/konten" className="btn btn-outline btn-sm"><Icon name="layers" className="h-4 w-4" /> Daftar konten</Link>
          {viewHref && <Link href={viewHref} target="_blank" className="btn btn-outline btn-sm"><Icon name="eye" className="h-4 w-4" /> Lihat di situs</Link>}
        </div>
      </div>

      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      {dirty && !msg && <Alert kind="warn">Ada perubahan yang belum disimpan.</Alert>}

      <section className="card space-y-5 p-5 md:p-7" aria-label="Informasi utama">
        <Field label={def.titleLabel} htmlFor="f-title" required>
          <input id="f-title" className="field" value={base.title} maxLength={200} placeholder={def.titlePlaceholder} onChange={(e) => set("title", e.target.value)} />
        </Field>
        {def.summaryLabel && (
          <Field label={def.summaryLabel} htmlFor="f-summary" required>
            <textarea id="f-summary" rows={3} className="field" value={base.summary} maxLength={3000} onChange={(e) => set("summary", e.target.value)} />
          </Field>
        )}
      </section>

      <section className="card space-y-5 p-5 md:p-7" aria-label="Penempatan">
        <h2 className="text-xl font-semibold text-brand">Penempatan di situs</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {def.cycle === "required" && (
            <Field label="Siklus PPL" htmlFor="f-cycle" help={placementText ? `Tampil di: ${placementText}` : undefined}>
              <select id="f-cycle" className="field" value={base.cycle ?? ""} onChange={(e) => changeCycle(e.target.value ? Number(e.target.value) : null)}>
                <option value="">— Pilih siklus —</option>
                {[1, 2, 3, 4].map((c) => (
                  <option key={c} value={c}>Siklus {c} {def.group === "beranda" ? "" : c === 1 ? "(UTS)" : "(UAS)"}</option>
                ))}
              </select>
            </Field>
          )}

          {def.cycle === "optional" && (
            <>
              <Field label="Halaman tujuan" htmlFor="f-page">
                <select id="f-page" className="field" value={base.page} onChange={(e) => changePage(e.target.value as PageKey)}>
                  {def.pages.map((p) => (
                    <option key={p} value={p}>{PAGES[p].label}</option>
                  ))}
                </select>
              </Field>
              {base.page === "uas" && (
                <Field label="Siklus PPL" htmlFor="f-cycle2">
                  <select id="f-cycle2" className="field" value={base.cycle ?? 2} onChange={(e) => changeCycle(Number(e.target.value))}>
                    {[2, 3, 4].map((c) => <option key={c} value={c}>Siklus {c}</option>)}
                  </select>
                </Field>
              )}
              {base.page !== "beranda" && (
                <Field label="Submenu / bagian" htmlFor="f-submenu" help="Kosongkan untuk menempatkan di submenu Media (UTS/UAS) atau di akhir halaman.">
                  <select id="f-submenu" className="field" value={base.submenu ?? ""} onChange={(e) => set("submenu", e.target.value || null)}>
                    <option value="">— Tidak ditentukan —</option>
                    {SUBMENUS[base.page].map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </Field>
              )}
            </>
          )}

          {def.cycle === "none" && !def.fixedSubmenu && (
            <Field label={base.page === "profil" ? "Bagian Profil Diri" : "Bagian Penutup"} htmlFor="f-submenu">
              <select id="f-submenu" className="field" value={base.submenu ?? SUBMENUS[base.page][0].key} onChange={(e) => set("submenu", e.target.value)}>
                {SUBMENUS[base.page].map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </Field>
          )}

          {showProduct && (
            <Field
              label="Dikaitkan dengan produk terpilih"
              htmlFor="f-product"
              help={def.cycle === "required" ? "Biarkan otomatis agar terhubung ke produk terpilih pada siklus ini." : "Opsional: tampilkan hanya pada produk tertentu."}
            >
              <select id="f-product" className="field" value={base.productId ?? ""} onChange={(e) => set("productId", e.target.value ? Number(e.target.value) : null)}>
                <option value="">{def.cycle === "required" ? "Otomatis — produk terpilih pada siklus ini" : "Tidak dikaitkan ke produk tertentu"}</option>
                {productOptions.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}{p.selected ? " (terpilih)" : ""}</option>
                ))}
              </select>
            </Field>
          )}

          {def.cycle === "none" && def.fixedSubmenu && <p className="text-sm text-ink-soft md:col-span-2">Konten ini tampil pada halaman Beranda ({def.label}).</p>}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Status publikasi" htmlFor="f-status" help="Draf tidak tampil di situs publik.">
            <select id="f-status" className="field" value={base.status} onChange={(e) => set("status", e.target.value as EntryStatus)}>
              <option value="published">Terbit</option>
              <option value="draft">Draf</option>
            </select>
          </Field>
          <Field label="Akses" htmlFor="f-access" help="Terbatas: hanya terlihat saat admin login. Disaring di server — tidak muncul di halaman publik, API, pencarian, maupun tautan berkas.">
            <select id="f-access" className="field" value={base.access} onChange={(e) => set("access", e.target.value as EntryAccess)}>
              <option value="public">Publik</option>
              <option value="private">Terbatas (privat)</option>
            </select>
          </Field>
        </div>
      </section>

      {def.fields.length > 0 && (
        <section className="card space-y-6 p-5 md:p-7" aria-label="Isi konten">
          <div>
            <h2 className="text-xl font-semibold text-brand">Isi {def.label}</h2>
            <p className="text-xs text-ink-soft">Field bertanda <span className="font-bold text-coral-600">•</span> diperlukan agar entri dianggap lengkap (tidak memblokir penyimpanan).</p>
          </div>
          {def.fields.map((f) => (
            <div key={f.key}>
              {f.kind === "image" || f.kind === "file" || f.kind === "files" ? (
                renderField(f)
              ) : (
                <Field label={f.label} htmlFor={`f-${f.key}`} help={f.help} required={f.required}>
                  {renderField(f)}
                </Field>
              )}
            </div>
          ))}
        </section>
      )}

      <div className="sticky bottom-3 z-20 flex flex-wrap items-center gap-2 rounded-3xl border border-brand-100 bg-white/95 p-3 shadow-lg backdrop-blur">
        <button type="submit" className="btn btn-sun" disabled={busy || (editing && !dirty)}>
          {busy ? <><Spinner /> Menyimpan…</> : <><Icon name="check" className="h-4 w-4" /> Simpan</>}
        </button>
        <button type="button" className="btn btn-outline" onClick={cancelChanges} disabled={!dirty || busy}>
          Batalkan perubahan
        </button>
        {editing && (
          <button type="button" className="btn btn-danger ml-auto" onClick={() => setConfirmDel(true)} disabled={busy}>
            <Icon name="trash" className="h-4 w-4" /> Hapus
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmDel}
        title="Hapus konten ini?"
        message={<>Konten <strong>“{initial.title}”</strong> akan dihapus permanen dari database. Tindakan ini tidak dapat dibatalkan (kecuali dengan restore backup).</>}
        confirmLabel="Ya, hapus"
        busy={delBusy}
        onConfirm={remove}
        onCancel={() => setConfirmDel(false)}
      />
    </form>
  );
}
