"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/site/Icon";
import { formatBytes, formatDate } from "@/lib/types";
import { callApi, precheckFile, uploadFile } from "./client-api";
import { AccessBadge, Alert, ConfirmDialog, Spinner } from "./ui";

export interface MediaItem {
  name: string;
  originalName: string;
  mime: string;
  size: number;
  access: "public" | "private";
  createdAt: string;
  usedBy: { id: number; title: string }[];
}

export function MediaManager({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [upBusy, setUpBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [del, setDel] = useState<MediaItem | null>(null);
  const [delBusy, setDelBusy] = useState(false);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setMsg(null);
    setUpBusy(true);
    let ok = 0;
    for (const f of Array.from(files)) {
      const bad = precheckFile(f);
      if (bad) {
        setMsg({ kind: "error", text: `${f.name}: ${bad}` });
        continue;
      }
      setPct(0);
      const r = await uploadFile(f, setPct);
      if (!r.ok) setMsg({ kind: "error", text: `${f.name}: ${r.error}` });
      else ok++;
    }
    setUpBusy(false);
    if (ok > 0) {
      setMsg((m) => m ?? { kind: "success", text: `${ok} berkas berhasil diunggah.` });
      router.refresh();
    }
  }

  async function copy(name: string) {
    try {
      await navigator.clipboard.writeText(`${location.origin}/api/media/${name}`);
      setMsg({ kind: "success", text: "Tautan berkas disalin." });
    } catch {
      setMsg({ kind: "error", text: "Tidak dapat menyalin otomatis. Salin dari tombol Buka." });
    }
  }

  async function remove() {
    if (!del) return;
    setDelBusy(true);
    const r = await callApi(`/api/media/${del.name}${del.usedBy.length ? "?force=1" : ""}`, { method: "DELETE" });
    setDelBusy(false);
    if (!r.ok) {
      setDel(null);
      return setMsg({ kind: "error", text: r.error });
    }
    setMsg({ kind: "success", text: `“${del.originalName}” dihapus.` });
    setDel(null);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <input id="lib-up" type="file" multiple className="sr-only" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} disabled={upBusy} />
        <label htmlFor="lib-up" className={`btn btn-sun btn-sm ${upBusy ? "pointer-events-none opacity-60" : ""}`}>
          {upBusy ? <Spinner /> : <Icon name="upload" className="h-4 w-4" />} {upBusy ? `Mengunggah… ${pct}%` : "Unggah berkas"}
        </label>
        <p className="text-xs text-ink-soft">PDF, DOCX, XLSX, PPTX, JPG, PNG, WEBP, MP4. Berkas baru bersifat privat sampai dipakai oleh konten yang terbit & publik.</p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-brand-200 bg-white p-10 text-center text-ink-soft">Belum ada berkas diunggah.</div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((m) => (
            <li key={m.name} className="card flex flex-wrap items-center gap-3 p-3 md:flex-nowrap">
              {m.mime.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/api/media/${m.name}`} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl border border-brand-100 object-cover" />
              ) : (
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand"><Icon name={m.mime.startsWith("video/") ? "video" : "file"} className="h-6 w-6" /></span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold" title={m.originalName}>{m.originalName}</p>
                <p className="truncate text-xs text-ink-soft">{formatBytes(m.size)} • {formatDate(m.createdAt)} • <span className="font-mono">{m.name}</span></p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <AccessBadge access={m.access} />
                  {m.usedBy.length > 0 ? (
                    <span className="chip border-leaf-100 bg-leaf-50 text-leaf-700">Dipakai: {m.usedBy.map((u) => u.title).slice(0, 2).join(", ")}{m.usedBy.length > 2 ? ` +${m.usedBy.length - 2}` : ""}</span>
                  ) : (
                    <span className="chip border-sun-100 bg-sun-50 text-sun-600">Belum dipakai</span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <a href={`/api/media/${m.name}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm"><Icon name="external" className="h-4 w-4" /> Buka</a>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => copy(m.name)}><Icon name="link" className="h-4 w-4" /> Salin</button>
                <button type="button" className="btn btn-danger btn-sm" aria-label={`Hapus ${m.originalName}`} onClick={() => setDel(m)}><Icon name="trash" className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={del !== null}
        title="Hapus berkas ini?"
        message={
          del && del.usedBy.length > 0 ? (
            <>Berkas <strong>{del.originalName}</strong> masih dipakai oleh: <strong>{del.usedBy.map((u) => u.title).join(", ")}</strong>. Bila dihapus, tautan pada konten tersebut akan rusak.</>
          ) : (
            <>Berkas <strong>{del?.originalName}</strong> akan dihapus permanen.</>
          )
        }
        confirmLabel="Ya, hapus"
        busy={delBusy}
        onConfirm={remove}
        onCancel={() => setDel(null)}
      />
    </div>
  );
}
