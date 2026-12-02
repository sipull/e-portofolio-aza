import { Icon } from "./Icon";
import { ImageGallery } from "./ImageGallery";
import { PdfPreview } from "./PdfPreview";
import { formatBytes, type FileRef, type IconName } from "@/lib/types";

export const isImageRef = (f: FileRef) => f.mime.startsWith("image/");

function iconFor(mime: string): IconName {
  if (mime === "application/pdf") return "file";
  if (mime.startsWith("video/")) return "video";
  if (mime.includes("spreadsheet")) return "chart";
  if (mime.includes("presentation")) return "layers";
  return "file";
}

function labelFor(mime: string): string {
  if (mime === "application/pdf") return "PDF";
  if (mime.includes("wordprocessing")) return "DOCX";
  if (mime.includes("spreadsheet")) return "XLSX";
  if (mime.includes("presentation")) return "PPTX";
  if (mime.startsWith("video/")) return "Video";
  return "Berkas";
}

export function FileCard({ file, label }: { file: FileRef; label?: string }) {
  const isPdf = file.mime === "application/pdf";
  const isVideo = file.mime === "video/mp4";
  return (
    <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-sm">
          <Icon name={iconFor(file.mime)} className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          {label && <p className="text-xs font-semibold uppercase tracking-wide text-aqua-700">{label}</p>}
          <p className="truncate font-semibold text-ink" title={file.name}>{file.name}</p>
          <p className="text-xs text-ink-soft">
            {labelFor(file.mime)} • {formatBytes(file.size)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(isPdf || isVideo) && (
            <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              <Icon name="external" className="h-4 w-4" /> Buka
            </a>
          )}
          <a href={`${file.url}?download=1`} className="btn btn-sun btn-sm" download>
            <Icon name="download" className="h-4 w-4" /> Unduh
          </a>
        </div>
      </div>
      {isPdf && <PdfPreview url={file.url} title={file.name} />}
      {isVideo && (
        <video controls preload="metadata" className="mt-3 w-full rounded-2xl bg-ink" aria-label={file.name}>
          <source src={file.url} type="video/mp4" />
          Peramban Anda tidak mendukung pemutar video. Gunakan tombol Unduh.
        </video>
      )}
      {!isPdf && !isVideo && (
        <p className="mt-2 text-xs text-ink-soft">Pratinjau tidak tersedia untuk jenis berkas ini. Gunakan tombol Unduh.</p>
      )}
    </div>
  );
}

/** Daftar berkas: gambar tampil sebagai galeri, berkas lain sebagai kartu unduh/pratinjau. */
export function FileList({ files, altFallback, label }: { files: FileRef[]; altFallback: string; label?: string }) {
  const images = files.filter(isImageRef);
  const others = files.filter((f) => !isImageRef(f));
  return (
    <div className="space-y-3">
      {label && <p className="font-display text-base font-semibold text-brand-700">{label}</p>}
      {images.length > 0 && (
        <ImageGallery images={images.map((f) => ({ url: f.url, alt: f.alt || `${altFallback} — ${f.name}` }))} />
      )}
      {others.map((f) => (
        <FileCard key={f.url} file={f} />
      ))}
    </div>
  );
}
