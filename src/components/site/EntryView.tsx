import { Icon } from "./Icon";
import { FileList, isImageRef } from "./FileList";
import { ImageGallery, type GalleryImage } from "./ImageGallery";
import { RichText } from "./RichText";
import { VideoEmbed } from "./VideoEmbed";
import { CONTENT_TYPES, isFilled, type EntryRecord, type FileRef } from "@/lib/types";

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const asFile = (v: unknown): FileRef | null =>
  v && typeof v === "object" && !Array.isArray(v) && typeof (v as FileRef).url === "string" ? (v as FileRef) : null;
const asFiles = (v: unknown): FileRef[] => (Array.isArray(v) ? v.map(asFile).filter((x): x is FileRef => x !== null) : []);

const TONES = ["border-brand", "border-aqua", "border-leaf", "border-coral", "border-sun"];

export function PrivateBadge() {
  return (
    <span className="chip border-coral bg-coral-50 text-coral-600" title="Hanya terlihat oleh admin yang sedang masuk">
      <Icon name="lock" className="h-3.5 w-3.5" /> Terbatas (hanya admin)
    </span>
  );
}

/** Renderer entri generik berbasis definisi tipe (CONTENT_TYPES) — sumber kebenaran yang sama dengan form admin. */
export function EntryView({ entry, admin = false }: { entry: EntryRecord; admin?: boolean }) {
  const def = CONTENT_TYPES[entry.type];
  const d = entry.data;

  if (entry.type === "video") {
    return (
      <article className="card p-5 md:p-7" id={`entri-${entry.id}`}>
        <header className="mb-4 flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-coral-50 text-coral-600">
            <Icon name="video" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-xl font-semibold text-brand">{entry.title}</h3>
            {admin && entry.access === "private" && <div className="mt-2"><PrivateBadge /></div>}
          </div>
        </header>
        {entry.summary && <p className="mb-4 whitespace-pre-line leading-relaxed">{entry.summary}</p>}
        <VideoEmbed title={entry.title} url={str(d.url)} file={asFile(d.file)} poster={asFile(d.poster)} />
      </article>
    );
  }

  const metas = def.fields.filter((f) => (f.kind === "text" || f.kind === "select") && isFilled(d[f.key]));
  const rich = def.fields.filter((f) => f.kind === "richtext");
  const links = def.fields.filter((f) => f.kind === "url" && isFilled(d[f.key]));

  const images: GalleryImage[] = [];
  const mainFiles: { label: string; file: FileRef }[] = [];
  const extraFiles: FileRef[] = [];
  for (const f of def.fields) {
    if (f.kind === "image") {
      const file = asFile(d[f.key]);
      if (file) images.push({ url: file.url, alt: file.alt || `${entry.title} — ${f.label}` });
    } else if (f.kind === "file") {
      const file = asFile(d[f.key]);
      if (file) {
        if (isImageRef(file)) images.push({ url: file.url, alt: file.alt || entry.title });
        else mainFiles.push({ label: f.label, file });
      }
    } else if (f.kind === "files") {
      for (const file of asFiles(d[f.key])) {
        if (isImageRef(file)) images.push({ url: file.url, alt: file.alt || `${entry.title} — ${file.name}` });
        else extraFiles.push(file);
      }
    }
  }
  const missing = def.fields.filter((f) => f.required && !isFilled(d[f.key]));
  const hasBody = rich.some((f) => isFilled(d[f.key])) || images.length || links.length || mainFiles.length || extraFiles.length;

  return (
    <article className="card p-5 md:p-7" id={`entri-${entry.id}`}>
      <header className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-aqua-50 text-aqua-700">
          <Icon name={def.icon} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-xl font-semibold text-brand md:text-2xl">{entry.title}</h3>
          {(metas.length > 0 || (admin && entry.access === "private")) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {metas.map((f) => (
                <span key={f.key} className="chip">
                  {f.label}: {str(d[f.key])}
                </span>
              ))}
              {admin && entry.access === "private" && <PrivateBadge />}
            </div>
          )}
        </div>
      </header>

      {entry.summary && <p className="mt-4 whitespace-pre-line leading-relaxed">{entry.summary}</p>}

      {hasBody && (
        <div className="mt-5 space-y-5">
          {rich
            .filter((f) => isFilled(d[f.key]))
            .map((f, i) => (
              <section key={f.key} className={`border-l-4 pl-4 ${TONES[i % TONES.length]}`}>
                <h4 className="mb-1.5 font-display text-lg font-semibold text-brand-700">{f.label}</h4>
                <RichText text={str(d[f.key])} />
              </section>
            ))}

          {images.length > 0 && <ImageGallery images={images} />}

          {links.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {links.map((f) => (
                <a key={f.key} href={str(d[f.key])} target="_blank" rel="noopener noreferrer" className="btn btn-brand btn-sm">
                  <Icon name="external" className="h-4 w-4" /> {f.label.replace(/\s*\(opsional\)/i, "")}
                </a>
              ))}
            </div>
          )}

          {mainFiles.map(({ label, file }) => (
            <FileList key={file.url} files={[file]} altFallback={entry.title} label={label} />
          ))}
          {extraFiles.length > 0 && <FileList files={extraFiles} altFallback={entry.title} label="Lampiran" />}
        </div>
      )}

      {missing.length > 0 && (
        <p className="mt-5 rounded-xl bg-sun-50 px-4 py-2.5 text-sm text-ink-soft">
          <span className="font-semibold text-ink">Belum dilengkapi:</span> {missing.map((f) => f.label).join(", ")}.
        </p>
      )}
    </article>
  );
}
