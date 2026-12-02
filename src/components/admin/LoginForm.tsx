"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/site/Decor";
import { Alert, Field, Spinner } from "./ui";
import { sendJson } from "./client-api";

export function LoginForm({ siteName }: { siteName: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!username.trim()) return setError("Nama pengguna wajib diisi.");
    if (!password) return setError("Kata sandi wajib diisi.");
    setBusy(true);
    const r = await sendJson("/api/auth/login", "POST", { username: username.trim(), password });
    if (!r.ok) {
      setBusy(false);
      setError(r.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-brand-50 via-cream to-aqua-50 px-4 py-10">
      <div className="card w-full max-w-md p-7 md:p-9">
        <div className="flex flex-col items-center text-center">
          <Logo className="h-14 w-14" />
          <h1 className="mt-3 text-3xl font-semibold text-brand">Masuk Admin</h1>
          <p className="mt-1 text-sm text-ink-soft">{siteName}</p>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          {error && <Alert kind="error">{error}</Alert>}
          <Field label="Nama pengguna" htmlFor="username">
            <input id="username" name="username" autoComplete="username" className="field" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={60} autoFocus />
          </Field>
          <Field label="Kata sandi" htmlFor="password">
            <input id="password" name="password" type="password" autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} maxLength={200} />
          </Field>
          <button type="submit" className="btn btn-sun w-full" disabled={busy}>
            {busy ? <><Spinner /> Memeriksa…</> : "Masuk"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-ink-soft">
          Halaman ini hanya untuk pemilik portofolio. <Link href="/" className="font-semibold text-brand underline">Kembali ke situs</Link>
        </p>
      </div>
    </div>
  );
}
