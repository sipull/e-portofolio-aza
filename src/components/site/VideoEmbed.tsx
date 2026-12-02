import { Icon } from "./Icon";
import { formatBytes, type FileRef } from "@/lib/types";

type Parsed = { kind: "iframe"; src: string } | { kind: "file"; src: string } | { kind: "link" };

/** Mengubah tautan video menjadi sumber embed yang aman (daftar putih host). */
export function parseVideoUrl(raw: string): Parsed {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const id = u.searchParams.get("v") ?? /^\/(?:embed|shorts|live)\/([\w-]{6,20})/.exec(u.pathname)?.[1];
      if (id && /^[\w-]{6,20}$/.test(id)) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    if (host === "youtu.be") {
      const id = u.pathname.slice(1);
      if (/^[\w-]{6,20}$/.test(id)) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    if (host === "vimeo.com") {
      const id = /^\/(\d{5,12})/.exec(u.pathname)?.[1];
      if (id) return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
    }
    if (host === "drive.google.com") {
      const id = /\/file\/d\/([\w-]+)/.exec(u.pathname)?.[1];
      if (id) return { kind: "iframe", src: `https://drive.google.com/file/d/${id}/preview` };
    }
    if (/\.(mp4|webm|ogg)$/i.test(u.pathname)) return { kind: "file", src: u.toString() };
  } catch {
    /* tautan relatif /api/media atau tidak valid */
  }
  if (raw.startsWith("/api/media/") && raw.endsWith(".mp4")) return { kind: "file", src: raw };
  return { kind: "link" };
}

export function VideoEmbed({
  title,
  url,
  file,
  poster,
}: {
  title: string;
  url?: string;
  file?: FileRef | null;
  poster?: FileRef | null;
}) {
  const parsed = url ? parseVideoUrl(url) : null;
  const hasAny = Boolean(url) || Boolean(file);
  if (!hasAny) {
    return <p className="text-sm italic text-ink-soft">Video belum tersedia.</p>;
  }
  return (
    <div className="space-y-3">
      {parsed?.kind === "iframe" && (
        <div className="aspect-video overflow-hidden rounded-2xl border border-brand-100 bg-ink">
          <iframe
            src={parsed.src}
            title={`Video: ${title}`}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full"
          />
        </div>
      )}
      {parsed?.kind === "file" && (
        <video
          controls
          preload="metadata"
          poster={poster?.url}
          className="aspect-video w-full rounded-2xl border border-brand-100 bg-ink"
          aria-label={title}
        >
          <source src={parsed.src} />
        </video>
      )}
      {parsed?.kind === "link" && url && (
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
          <Icon name="external" className="h-4 w-4" /> Buka video di tab baru
        </a>
      )}
      {file && file.mime === "video/mp4" && (
        <>
          <video
            controls
            preload="metadata"
            poster={poster?.url}
            className="aspect-video w-full rounded-2xl border border-brand-100 bg-ink"
            aria-label={title}
          >
            <source src={file.url} type="video/mp4" />
          </video>
          <a href={`${file.url}?download=1`} download className="btn btn-outline btn-sm">
            <Icon name="download" className="h-4 w-4" /> Unduh video ({formatBytes(file.size)})
          </a>
        </>
      )}
    </div>
  );
}
