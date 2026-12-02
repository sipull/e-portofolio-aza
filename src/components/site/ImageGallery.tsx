"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "./Icon";

export interface GalleryImage {
  url: string;
  alt: string;
}

/** Galeri gambar dengan lightbox (Esc untuk menutup, panah untuk berpindah). */
export function ImageGallery({ images, className = "" }: { images: GalleryImage[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = images.length;

  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + count) % count)), [count]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close, move]);

  if (count === 0) return null;
  const single = count === 1;

  return (
    <>
      <ul className={`grid gap-3 ${single ? "grid-cols-1" : "grid-cols-2 md:grid-cols-3"} ${className}`}>
        {images.map((img, i) => (
          <li key={img.url + i}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block w-full overflow-hidden rounded-2xl border border-brand-100 bg-brand-50"
              aria-label={`Perbesar gambar: ${img.alt}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt}
                loading="lazy"
                decoding="async"
                className={`w-full object-cover transition duration-300 group-hover:scale-[1.03] ${single ? "max-h-[28rem]" : "aspect-[4/3]"}`}
              />
              <span className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-brand opacity-0 shadow transition group-hover:opacity-100 group-focus-visible:opacity-100">
                <Icon name="eye" className="h-4 w-4" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau gambar"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink/90 p-4"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Tutup"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-ink"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Gambar sebelumnya"
                onClick={(e) => {
                  e.stopPropagation();
                  move(-1);
                }}
                className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 rotate-180 place-items-center rounded-full bg-white text-ink"
              >
                <Icon name="chevron" className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Gambar berikutnya"
                onClick={(e) => {
                  e.stopPropagation();
                  move(1);
                }}
                className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-ink"
              >
                <Icon name="chevron" className="h-5 w-5" />
              </button>
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[open].url}
            alt={images[open].alt}
            className="max-h-[78vh] max-w-full rounded-2xl bg-white object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="mt-3 max-w-2xl text-center text-sm text-white" onClick={(e) => e.stopPropagation()}>
            {images[open].alt} {count > 1 && <span className="opacity-70">({open + 1}/{count})</span>}
          </p>
        </div>
      )}
    </>
  );
}
