"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/site/Icon";
import { ACCEPT_BY_KIND, formatBytes, type FileRef } from "@/lib/types";
import { precheckFile, uploadFile } from "./client-api";
import { Alert, Spinner } from "./ui";

type Accept = "image" | "doc" | "video" | "any";

function Item({
  file,
  onRemove,
  onAlt,
  showAlt,
}: {
  file: FileRef;
  onRemove: () => void;
  onAlt: (v: string) => void;
  showAlt: boolean;
}) {
  const isImg = file.mime.startsWith("image/");
  return (
    <li className="flex gap-3 rounded-2xl border border-brand-100 bg-white p-3">
      {isImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={file.url} alt={file.alt || ""} className="h-16 w-16 shrink-0 rounded-xl border border-brand-100 object-cover" />
      ) : (
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
          <Icon name={file.mime.startsWith("video/") ? "video" : "file"} className="h-6 w-6" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold" title={file.name}>{file.name}</p>
        <p className="text-xs text-ink-soft">{file.mime.split("/")[1]?.split(".").pop()?.toUpperCase()} • {formatBytes(file.size)}</p>
        {showAlt && isImg && (
          <input
            className="field mt-2 !py-1.5 text-sm"
            placeholder="Teks alternatif gambar (deskripsi untuk pembaca layar)"
            aria-label={`Teks alternatif untuk ${file.name}`}
            value={file.alt ?? ""}
            maxLength={300}
            onChange={(e) => onAlt(e.target.value)}
          />
        )}
        <div className="mt-2 flex gap-2">
          <a href={file.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-brand underline">Buka</a>
          <button type="button" onClick={onRemove} className="text-xs font-semibold text-red-700 underline">Lepas</button>
        </div>
      </div>
    </li>
  );
}

/** Unggah satu berkas (single) atau beberapa berkas (multiple) ke /api/upload, dengan kemajuan & pesan galat. */
export function FileField({
  label,
  accept = "any",
  multiple = false,
  value,
  onChange,
  help,
}: {
  label: string;
  accept?: Accept;
  multiple?: boolean;
  value: FileRef | FileRef[] | null;
  onChange: (v: FileRef | FileRef[] | null) => void;
  help?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [pct, setPct] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const list: FileRef[] = Array.isArray(value) ? value : value ? [value] : [];
  const showAlt = accept === "image" || accept === "any";

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    const added: FileRef[] = [];
    for (const f of Array.from(files)) {
      const bad = precheckFile(f, accept);
      if (bad) {
        setError(`${f.name}: ${bad}`);
        continue;
      }
      setBusy(f.name);
      setPct(0);
      const r = await uploadFile(f, setPct);
      if (!r.ok) {
        setError(`${f.name}: ${r.error}`);
        continue;
      }
      added.push(r.data.file);
      if (!multiple) break;
    }
    setBusy(null);
    if (inputRef.current) inputRef.current.value = "";
    if (added.length === 0) return;
    onChange(multiple ? [...list, ...added] : added[0]);
  }

  function update(i: number, patch: Partial<FileRef>) {
    const next = list.map((f, idx) => (idx === i ? { ...f, ...patch } : f));
    onChange(multiple ? next : (next[0] ?? null));
  }
  function remove(i: number) {
    const next = list.filter((_, idx) => idx !== i);
    onChange(multiple ? next : null);
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-ink">{label}</p>
      {list.length > 0 && (
        <ul className="mb-3 space-y-2">
          {list.map((f, i) => (
            <Item key={f.url + i} file={f} showAlt={showAlt} onAlt={(v) => update(i, { alt: v })} onRemove={() => remove(i)} />
          ))}
        </ul>
      )}
      {(multiple || list.length === 0) && (
        <div>
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            id={`up-${label.replace(/\W+/g, "-")}`}
            accept={ACCEPT_BY_KIND[accept]}
            multiple={multiple}
            onChange={(e) => handleFiles(e.target.files)}
            disabled={busy !== null}
          />
          <label
            htmlFor={`up-${label.replace(/\W+/g, "-")}`}
            className={`btn btn-outline btn-sm ${busy ? "pointer-events-none opacity-60" : ""}`}
          >
            {busy ? <Spinner /> : <Icon name="upload" className="h-4 w-4" />}
            {busy ? `Mengunggah… ${pct}%` : multiple ? "Pilih berkas…" : list.length ? "Ganti berkas…" : "Pilih berkas…"}
          </label>
          {busy && (
            <div className="mt-2 h-2 max-w-xs overflow-hidden rounded-full bg-brand-100" aria-hidden="true">
              <div className="h-full bg-aqua transition-all" style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>
      )}
      {help && <p className="mt-1 text-xs text-ink-soft">{help}</p>}
      {error && <div className="mt-2"><Alert kind="error">{error}</Alert></div>}
    </div>
  );
}
