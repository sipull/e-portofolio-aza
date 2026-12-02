"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/site/Icon";
import { formatDate } from "@/lib/types";
import { sendJson } from "./client-api";
import { Alert, ConfirmDialog, Spinner } from "./ui";

interface Summary {
  exportedAt: string | null;
  entries: number;
  media: number;
  includesFiles: boolean;
  settings: number;
  warnings: string[];
}

export function BackupPanel({ counts }: { counts: { entries: number; media: number } }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [backup, setBackup] = useState<unknown>(null);
  const [fileName, setFileName] = useState("");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [checking, setChecking] = useState(false);
  const [agree, setAgree] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  function reset() {
    setBackup(null);
    setSummary(null);
    setFileName("");
    setAgree(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function choose(f: File | undefined) {
    setMsg(null);
    setSummary(null);
    setBackup(null);
    setAgree(false);
    if (!f) return;
    setFileName(f.name);
    if (!/\.json$/i.test(f.name)) return setMsg({ kind: "error", text: "Pilih berkas backup berformat .json." });
    if (f.size > 150 * 1024 * 1024) return setMsg({ kind: "error", text: "Berkas backup terlalu besar (maks. 150 MB)." });
    setChecking(true);
    let parsed: unknown;
    try {
      parsed = JSON.parse(await f.text());
    } catch {
      setChecking(false);
      return setMsg({ kind: "error", text: "Berkas tidak dapat dibaca: isi bukan JSON yang valid." });
    }
    const r = await sendJson<{ summary: Summary }>("/api/restore?dryRun=1", "POST", { backup: parsed });
    setChecking(false);
    if (!r.ok) return setMsg({ kind: "error", text: r.error });
    setBackup(parsed);
    setSummary(r.data.summary);
  }

  async function restore() {
    setBusy(true);
    const r = await sendJson<{ summary: Summary }>("/api/restore", "POST", { backup, confirm: true });
    setBusy(false);
    setConfirm(false);
    if (!r.ok) return setMsg({ kind: "error", text: `Pemulihan gagal, data lama tidak diubah. ${r.error}` });
    setMsg({ kind: "success", text: `Pemulihan berhasil: ${r.data.summary.entries} entri dan pengaturan dipulihkan${r.data.summary.includesFiles ? `, ${r.data.summary.media} berkas` : ""}.` });
    reset();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}

      <section className="card space-y-4 p-5 md:p-7" aria-labelledby="h-export">
        <h2 id="h-export" className="text-xl font-semibold text-brand">Ekspor data (backup)</h2>
        <p className="text-sm leading-relaxed text-ink-soft">
          Saat ini tersimpan <strong>{counts.entries} entri</strong> dan <strong>{counts.media} berkas</strong>. Backup berupa satu berkas JSON berisi pengaturan, seluruh entri
          (termasuk draf & terbatas), dan metadata berkas. Pilih <em>lengkap</em> untuk menyertakan isi berkas (dikodekan base64, ukuran lebih besar).
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="/api/backup" className="btn btn-sun"><Icon name="download" className="h-4 w-4" /> Unduh backup lengkap (dengan berkas)</a>
          <a href="/api/backup?files=0" className="btn btn-outline"><Icon name="download" className="h-4 w-4" /> Unduh tanpa isi berkas</a>
        </div>
        <Alert kind="info">Simpan berkas backup di tempat aman: berisi dokumen terbatas. Akun admin & kata sandi tidak ikut dicadangkan.</Alert>
      </section>

      <section className="card space-y-4 p-5 md:p-7" aria-labelledby="h-import">
        <h2 id="h-import" className="text-xl font-semibold text-brand">Impor data (pemulihan)</h2>
        <p className="text-sm leading-relaxed text-ink-soft">
          Berkas backup divalidasi di server terlebih dahulu. Pemulihan <strong>mengganti seluruh entri dan pengaturan</strong> saat ini, dijalankan dalam satu transaksi (bila gagal, data lama tidak berubah).
        </p>
        <div>
          <input ref={inputRef} id="restore-file" type="file" accept="application/json,.json" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} disabled={checking || busy} />
          <label htmlFor="restore-file" className={`btn btn-outline ${checking || busy ? "pointer-events-none opacity-60" : ""}`}>
            {checking ? <Spinner /> : <Icon name="upload" className="h-4 w-4" />} {checking ? "Memvalidasi…" : "Pilih berkas backup (.json)"}
          </label>
          {fileName && <span className="ml-3 text-sm text-ink-soft">{fileName}</span>}
        </div>

        {summary && (
          <div className="space-y-3 rounded-2xl border border-leaf-100 bg-leaf-50 p-4">
            <p className="font-semibold text-leaf-700"><Icon name="check" className="mr-1 inline h-4 w-4" /> Berkas backup valid</p>
            <ul className="grid gap-1 text-sm sm:grid-cols-2">
              <li>Dibuat: <strong>{summary.exportedAt ? formatDate(summary.exportedAt) : "tidak diketahui"}</strong></li>
              <li>Entri: <strong>{summary.entries}</strong></li>
              <li>Pengaturan: <strong>{summary.settings}</strong> nilai</li>
              <li>Berkas: <strong>{summary.media}</strong> ({summary.includesFiles ? "dengan isi" : "metadata saja"})</li>
            </ul>
            {summary.warnings.map((w) => <Alert key={w} kind="warn">{w}</Alert>)}
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--brand)]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>Saya mengerti bahwa seluruh entri dan pengaturan saat ini akan diganti dengan isi backup ini.</span>
            </label>
            <div className="flex gap-2">
              <button type="button" className="btn btn-danger" disabled={!agree || busy} onClick={() => setConfirm(true)}>
                {busy ? <><Spinner /> Memulihkan…</> : "Pulihkan data"}
              </button>
              <button type="button" className="btn btn-outline" onClick={reset} disabled={busy}>Batal</button>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirm}
        title="Ganti seluruh data dengan backup?"
        message={<>Sebanyak <strong>{counts.entries}</strong> entri saat ini akan digantikan oleh <strong>{summary?.entries}</strong> entri dari backup. Disarankan mengunduh backup data saat ini lebih dulu.</>}
        confirmLabel="Ya, pulihkan"
        busy={busy}
        onConfirm={restore}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
}
