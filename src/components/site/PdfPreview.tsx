"use client";

import { useState } from "react";
import { Icon } from "./Icon";

/** Pratinjau PDF dimuat hanya saat diminta, agar halaman tetap ringan. */
export function PdfPreview({ url, title }: { url: string; title: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mt-3">
      <button type="button" className="btn btn-outline btn-sm" onClick={() => setShow((v) => !v)} aria-expanded={show}>
        <Icon name="eye" className="h-4 w-4" />
        {show ? "Sembunyikan pratinjau" : "Pratinjau dokumen"}
      </button>
      {show && (
        <iframe
          src={url}
          title={`Pratinjau: ${title}`}
          className="mt-3 h-[70vh] min-h-[420px] w-full rounded-2xl border border-brand-100 bg-white"
        />
      )}
    </div>
  );
}
