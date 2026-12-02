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
  const [showPassword, setShowPassword] = useState(false);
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
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className="field pr-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                maxLength={200}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-soft hover:text-brand focus:outline-none"
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.584 10.587a2 2 0 002.828 2.826M9.363 5.365A9.466 9.466 0 0112 5c4.478 0 8.268 2.943 9.543 7a9.97 9.97 0 01-1.563 3.029m-5.858.908a3 3 0 01-4.243-4.243M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </button>
            </div>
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
