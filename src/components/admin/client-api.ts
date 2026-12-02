"use client";

import { ALLOWED_UPLOADS, formatBytes, type FileRef } from "@/lib/types";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; status: number };

/** Pemanggil API admin: menangani galat jaringan dan sesi berakhir (401 → kembali ke login). */
export async function callApi<T = Record<string, unknown>>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, { credentials: "same-origin", ...init });
    let json: { ok?: boolean; error?: string } | null = null;
    try {
      json = await res.json();
    } catch {
      /* bukan JSON */
    }
    if (res.status === 401 && !url.includes("/auth/login")) {
      window.location.href = "/admin";
      return { ok: false, error: "Sesi berakhir. Mengalihkan ke halaman login…", status: 401 };
    }
    if (!res.ok || json?.ok === false) {
      return { ok: false, error: json?.error ?? `Permintaan gagal (kode ${res.status}).`, status: res.status };
    }
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.", status: 0 };
  }
}

export function sendJson<T = Record<string, unknown>>(url: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown) {
  return callApi<T>(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Pemeriksaan awal di browser (pemeriksaan sebenarnya tetap dilakukan di server). */
export function precheckFile(file: File, accept?: "image" | "doc" | "video" | "any"): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const rule = ALLOWED_UPLOADS[ext];
  if (!rule) return "Jenis berkas tidak didukung (PDF, DOCX, XLSX, PPTX, JPG, PNG, WEBP, MP4).";
  if (accept && accept !== "any" && rule.group !== accept) {
    const label = { image: "gambar", doc: "dokumen", video: "video" }[accept];
    return `Field ini hanya menerima ${label}.`;
  }
  if (file.size > rule.max) return `Ukuran berkas ${formatBytes(file.size)} melebihi batas ${formatBytes(rule.max)}.`;
  if (file.size === 0) return "Berkas kosong.";
  return null;
}

/** Unggah dengan indikator kemajuan. */
export function uploadFile(file: File, onProgress?: (pct: number) => void, alt?: string): Promise<ApiResult<{ file: FileRef }>> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onerror = () =>
      resolve({ ok: false, error: "Unggah gagal: tidak dapat terhubung ke server.", status: 0 });
    xhr.onload = () => {
      let json: { ok?: boolean; error?: string; file?: FileRef } | null = null;
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        /* abaikan */
      }
      if (xhr.status === 401) {
        window.location.href = "/admin";
        return resolve({ ok: false, error: "Sesi berakhir.", status: 401 });
      }
      if (xhr.status >= 200 && xhr.status < 300 && json?.ok && json.file) {
        resolve({ ok: true, data: { file: json.file } });
      } else {
        resolve({ ok: false, error: json?.error ?? `Unggah gagal (kode ${xhr.status}).`, status: xhr.status });
      }
    };
    const fd = new FormData();
    fd.append("file", file);
    if (alt) fd.append("alt", alt);
    xhr.send(fd);
  });
}
