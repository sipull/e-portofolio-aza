"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/site/Icon";
import { ACCESS_LABEL, STATUS_LABEL, type EntryAccess, type EntryStatus } from "@/lib/types";

export function Alert({ kind, children }: { kind: "success" | "error" | "info" | "warn"; children: ReactNode }) {
  const styles = {
    success: "border-leaf bg-leaf-50 text-leaf-700",
    error: "border-red-300 bg-red-50 text-red-800",
    info: "border-brand-200 bg-brand-50 text-brand-700",
    warn: "border-sun-600/40 bg-sun-50 text-ink",
  }[kind];
  const icon = { success: "check", error: "alert", info: "info", warn: "alert" }[kind] as "check" | "alert" | "info";
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${styles}`}>
      <Icon name={icon} className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: EntryStatus }) {
  return (
    <span className={`chip ${status === "published" ? "border-leaf-100 bg-leaf-50 text-leaf-700" : "border-sun-100 bg-sun-50 text-sun-600"}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function AccessBadge({ access }: { access: EntryAccess }) {
  return (
    <span className={`chip ${access === "public" ? "" : "border-coral-100 bg-coral-50 text-coral-600"}`}>
      <Icon name={access === "public" ? "eye" : "lock"} className="h-3 w-3" />
      {ACCESS_LABEL[access]}
    </span>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Ya, lanjutkan",
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-ink/60 p-4" onClick={() => !busy && onCancel()}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-title"
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="dlg-title" className="text-xl font-semibold text-brand">{title}</h2>
        <div className="mt-2 text-sm leading-relaxed text-ink">{message}</div>
        <div className="mt-6 flex justify-end gap-2">
          <button ref={cancelRef} type="button" className="btn btn-outline btn-sm" onClick={onCancel} disabled={busy}>
            Batal
          </button>
          <button type="button" className={`btn btn-sm ${danger ? "btn-danger" : "btn-brand"}`} onClick={onConfirm} disabled={busy}>
            {busy ? "Memproses…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Field({
  label,
  htmlFor,
  help,
  required,
  children,
}: {
  label: string;
  htmlFor?: string;
  help?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
        {required && <span className="ml-1 text-coral-600" title="Diperlukan agar entri dianggap lengkap">•</span>}
      </label>
      {children}
      {help && <p className="mt-1 text-xs leading-relaxed text-ink-soft">{help}</p>}
    </div>
  );
}
