"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { HEX_RE, SETTING_DEFAULTS, SETTING_FIELDS, SETTING_GROUPS, type FileRef, type Settings } from "@/lib/types";
import { sendJson } from "./client-api";
import { FileField } from "./FileField";
import { Alert, Field, Spinner } from "./ui";
import { Icon } from "@/components/site/Icon";

export function SettingsForm({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [values, setValues] = useState<Settings>(initial);
  const [saved, setSaved] = useState<Settings>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  const set = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    for (const f of SETTING_FIELDS) {
      if (f.kind === "color" && !HEX_RE.test(values[f.key])) return setMsg({ kind: "error", text: `${f.label}: gunakan format warna #RRGGBB.` });
      if (f.key === "siteName" && !values.siteName.trim()) return setMsg({ kind: "error", text: "Nama website wajib diisi." });
      if (f.key === "ownerName" && !values.ownerName.trim()) return setMsg({ kind: "error", text: "Nama pemilik wajib diisi." });
    }
    setBusy(true);
    const r = await sendJson<{ settings: Settings }>("/api/settings", "PUT", values);
    setBusy(false);
    if (!r.ok) return setMsg({ kind: "error", text: r.error });
    setValues(r.data.settings);
    setSaved(r.data.settings);
    setMsg({ kind: "success", text: "Pengaturan tersimpan dan langsung diterapkan ke halaman publik." });
    router.refresh();
  }

  function cancel() {
    setValues(saved);
    setMsg({ kind: "success", text: "Perubahan yang belum disimpan dibatalkan." });
  }

  function resetColors() {
    setValues((s) => ({
      ...s,
      ...Object.fromEntries(SETTING_FIELDS.filter((f) => f.kind === "color").map((f) => [f.key, SETTING_DEFAULTS[f.key]])),
    }));
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      {dirty && !msg && <Alert kind="warn">Ada perubahan yang belum disimpan.</Alert>}

      {SETTING_GROUPS.filter((g) => g !== "Teks Alternatif Gambar").map((group) => {
        // Field teks alternatif dirender di dalam kolom gambarnya, bukan sebagai baris sendiri.
        const fields = SETTING_FIELDS.filter(
          (f) => f.group === group && f.key !== "profilePhotoAlt" && f.group !== "Teks Alternatif Gambar",
        );
        const isImageGroup = group === "Gambar Halaman";
        return (
          <section key={group} className="card space-y-5 p-5 md:p-7" aria-label={group}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-brand">{group}</h2>
              {group === "Warna Tema" && (
                <button type="button" className="btn btn-outline btn-sm" onClick={resetColors}>Pulihkan warna bawaan</button>
              )}
            </div>
            {isImageGroup && (
              <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm leading-relaxed">
                <p className="font-semibold text-brand">Ganti ilustrasi dengan foto Anda sendiri</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-soft">
                  <li>Unggah foto Anda di menu <strong>Berkas</strong> (atau langsung di bawah ini).</li>
                  <li>Pilih berkas pada kolom yang ingin diganti — alamat <code className="rounded bg-white px-1">/api/media/…</code> akan tersimpan otomatis.</li>
                  <li>Isi <strong>teks alternatif</strong> (keterangan singkat) agar tetap ramah pembaca layar.</li>
                  <li>Tekan <strong>Simpan pengaturan</strong>. Halaman publik langsung memakai foto Anda.</li>
                </ol>
                <p className="mt-2 text-xs">Kolom yang dikosongkan kembali memakai ilustrasi bawaan.</p>
              </div>
            )}
            <div className={group === "Visibilitas Bagian" ? "grid gap-3" : isImageGroup ? "grid gap-5" : "grid gap-5 md:grid-cols-2"}>
              {fields.map((f) => {
                const id = `s-${f.key}`;
                const wide = f.kind === "textarea" || f.kind === "image";
                if (f.kind === "toggle") {
                  return (
                    <label key={f.key} htmlFor={id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/40 px-4 py-3">
                      <input id={id} type="checkbox" className="h-5 w-5 accent-[var(--brand)]" checked={values[f.key] === "1"} onChange={(e) => set(f.key, e.target.checked ? "1" : "0")} />
                      <span className="text-sm font-semibold">{f.label}</span>
                    </label>
                  );
                }
                if (f.kind === "image") {
                  const altKey = `${f.key}Alt`;
                  const file: FileRef | null = values[f.key] ? { url: values[f.key], name: f.label, size: 0, mime: "image/*", alt: values[altKey] } : null;
                  return (
                    <div key={f.key} className="md:col-span-2">
                      <FileField
                        label={f.label}
                        accept="image"
                        value={file}
                        help={f.help ?? "Unggah foto Anda. Biarkan kosong untuk memakai ilustrasi bawaan."}
                        onChange={(v) => {
                          const one = Array.isArray(v) ? v[0] : v;
                          setValues((s) => ({ ...s, [f.key]: one?.url ?? "", [altKey]: one?.alt ?? s[altKey] ?? "" }));
                        }}
                      />
                      <div className="mt-2">
                        <label htmlFor={`s-${altKey}`} className="mb-1 block text-xs font-semibold text-ink">
                          Teks alternatif untuk gambar ini
                        </label>
                        <input
                          id={`s-${altKey}`}
                          className="field !py-1.5 text-sm"
                          value={values[altKey] ?? ""}
                          maxLength={300}
                          placeholder="mis. Guru dan murid di kelas saat activities pembelajaran"
                          onChange={(e) => set(altKey, e.target.value)}
                        />
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={f.key} className={wide ? "md:col-span-2" : ""}>
                    <Field label={f.label} htmlFor={id} help={f.help}>
                      {f.kind === "textarea" ? (
                        <textarea id={id} rows={3} className="field" value={values[f.key]} maxLength={f.maxLength ?? 2000} onChange={(e) => set(f.key, e.target.value)} />
                      ) : f.kind === "color" ? (
                        <div className="flex items-center gap-2">
                          <input id={id} type="color" aria-label={f.label} className="h-11 w-14 cursor-pointer rounded-xl border border-brand-200 bg-white p-1" value={HEX_RE.test(values[f.key]) ? values[f.key] : "#000000"} onChange={(e) => set(f.key, e.target.value)} />
                          <input aria-label={`${f.label} (kode heksadesimal)`} className="field font-mono" value={values[f.key]} maxLength={7} onChange={(e) => set(f.key, e.target.value)} />
                        </div>
                      ) : (
                        <input id={id} type={f.kind === "url" ? "url" : "text"} className="field" value={values[f.key]} maxLength={f.maxLength ?? 300} onChange={(e) => set(f.key, e.target.value)} />
                      )}
                    </Field>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <p className="text-sm text-ink-soft">
        Teks bagian Penutup (harapan, terima kasih, refleksi, komitmen, pesan akhir) dikelola sebagai konten di menu <Link className="font-semibold text-brand underline" href="/admin/konten?type=penutup">Kelola Konten → Penutup</Link>.
      </p>

      <div className="sticky bottom-3 z-20 flex flex-wrap items-center gap-2 rounded-3xl border border-brand-100 bg-white/95 p-3 shadow-lg backdrop-blur">
        <button type="submit" className="btn btn-sun" disabled={busy || !dirty}>
          {busy ? <><Spinner /> Menyimpan…</> : <><Icon name="check" className="h-4 w-4" /> Simpan pengaturan</>}
        </button>
        <button type="button" className="btn btn-outline" onClick={cancel} disabled={!dirty || busy}>Batalkan perubahan</button>
      </div>
    </form>
  );
}

export function PasswordForm({ mustChange }: { mustChange: boolean }) {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (next.length < 10) return setMsg({ kind: "error", text: "Kata sandi baru minimal 10 karakter." });
    if (next !== confirm) return setMsg({ kind: "error", text: "Konfirmasi kata sandi tidak sama." });
    setBusy(true);
    const r = await sendJson<{ message: string }>("/api/auth/password", "POST", { current, next });
    setBusy(false);
    if (!r.ok) return setMsg({ kind: "error", text: r.error });
    setCurrent("");
    setNext("");
    setConfirm("");
    setMsg({ kind: "success", text: r.data.message });
    router.refresh();
  }

  return (
    <form id="kata-sandi" onSubmit={submit} className="card scroll-mt-6 space-y-4 p-5 md:p-7" noValidate>
      <h2 className="text-xl font-semibold text-brand">Ganti Kata Sandi</h2>
      {mustChange && <Alert kind="warn">Anda masih memakai kata sandi sementara. Segera ganti dengan kata sandi baru.</Alert>}
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Kata sandi saat ini" htmlFor="pw-cur">
          <input id="pw-cur" type="password" autoComplete="current-password" className="field" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </Field>
        <Field label="Kata sandi baru (min. 10 karakter)" htmlFor="pw-new">
          <input id="pw-new" type="password" autoComplete="new-password" className="field" value={next} onChange={(e) => setNext(e.target.value)} />
        </Field>
        <Field label="Ulangi kata sandi baru" htmlFor="pw-conf">
          <input id="pw-conf" type="password" autoComplete="new-password" className="field" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
      </div>
      <button type="submit" className="btn btn-brand btn-sm" disabled={busy || !current || !next}>
        {busy ? <><Spinner /> Menyimpan…</> : "Ganti kata sandi"}
      </button>
    </form>
  );
}
