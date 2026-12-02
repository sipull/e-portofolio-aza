import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/site/Avatar";
import { pageImage, pageImageAlt } from "@/components/site/page-image";
import { Flower, Leaf } from "@/components/site/Decor";
import { NotYet } from "@/components/site/EmptyState";
import { PrivateBadge } from "@/components/site/EntryView";
import { Icon } from "@/components/site/Icon";
import { ImageGallery } from "@/components/site/ImageGallery";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { RichText } from "@/components/site/RichText";
import { VideoEmbed } from "@/components/site/VideoEmbed";
import { isAdminViewer } from "@/lib/auth";
import { getSettings, listPublic } from "@/lib/data";
import { SUBMENUS, isFilled, type FileRef } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Profil Diri" };

const asFile = (v: unknown): FileRef | null =>
  v && typeof v === "object" && typeof (v as FileRef).url === "string" ? (v as FileRef) : null;

const TONES = [
  "bg-brand-50 text-brand",
  "bg-aqua-50 text-aqua-700",
  "bg-leaf-50 text-leaf-700",
  "bg-sun-50 text-sun-600",
  "bg-coral-50 text-coral-600",
];

export default async function ProfilPage() {
  const [s, admin] = await Promise.all([getSettings(), isAdminViewer()]);
  const all = await listPublic({ page: "profil" }, admin);
  const sections = SUBMENUS.profil;

  return (
    <>
      <PageHero
        eyebrow="Profil Diri"
        title="Kenali Saya"
        subtitle="Identitas, latar belakang, nilai, dan arah pengembangan saya sebagai calon guru profesional sekolah dasar."
        image={pageImage(s, "imageProfilHero", "/images/profil.jpg")}
        imageAlt={pageImageAlt(s, "imageProfilHero", "Suasana ruang belajar di sekolah")}
      />

      <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-28 pt-6 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <div className="card relative overflow-hidden p-6 text-center">
              <Flower className="anim-sway absolute -right-3 -top-3 h-14 w-14 opacity-90" />
              <Leaf className="anim-sway absolute -bottom-3 -left-3 h-12 w-12 opacity-90" />
              <div className="relative mx-auto h-44 w-44 overflow-hidden rounded-[2rem] border-[6px] border-sun shadow-lg">
                <Avatar s={s} className="h-full w-full" />
              </div>
              {!s.profilePhoto && <p className="mt-2 text-xs text-ink-soft">Foto profil belum diunggah (placeholder ilustratif).</p>}
              <h2 className="mt-4 text-2xl font-semibold text-brand">{s.ownerName}</h2>
              <p className="mt-1 text-sm font-semibold text-aqua-700">{s.tagline}</p>
              <dl className="mt-4 space-y-2 text-left text-sm">
                {[
                  { icon: "cap" as const, k: "Program", v: s.program },
                  { icon: "school" as const, k: "Perguruan tinggi", v: s.university },
                  { icon: "flag" as const, k: "Tempat PPL", v: s.pplSchool },
                ].map((r) => (
                  <div key={r.k} className="flex gap-3 rounded-2xl bg-brand-50/70 px-3 py-2">
                    <Icon name={r.icon} className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <div>
                      <dt className="text-[0.68rem] font-bold uppercase tracking-wider text-ink-soft">{r.k}</dt>
                      <dd className="font-medium">{r.v}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
            <nav aria-label="Bagian profil" className="card mt-5 hidden p-3 lg:block">
              <ul className="space-y-0.5">
                {sections.map((sec) => (
                  <li key={sec.key}>
                    <a href={`#bagian-${sec.key}`} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink transition hover:bg-sun-100">
                      <Icon name={sec.icon} className="h-4 w-4 text-aqua-700" /> {sec.short}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>
        </aside>

        <div className="space-y-6">
          {sections.map((sec, i) => {
            const list = all.filter((e) => e.submenu === sec.key && (e.type === "profil" || e.type === "video"));
            const hasContent = list.some((e) => e.type === "video" || isFilled(e.data.isi) || asFile(e.data.gambar));
            return (
              <Reveal key={sec.key}>
                <section id={`bagian-${sec.key}`} aria-labelledby={`h-${sec.key}`} className="card scroll-mt-28 p-6 md:p-7">
                  <header className="mb-4 flex items-center gap-3">
                    <span className={`grid h-11 w-11 place-items-center rounded-2xl ${TONES[i % TONES.length]}`}>
                      <Icon name={sec.icon} className="h-5 w-5" />
                    </span>
                    <h2 id={`h-${sec.key}`} className="text-2xl font-semibold text-brand">{sec.label}</h2>
                  </header>
                  {!hasContent ? (
                    <p className="rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/40 px-4 py-4">
                      <NotYet>Belum dilengkapi</NotYet>
                    </p>
                  ) : (
                    <div className="space-y-5">
                      {list.map((e) => {
                        if (e.type === "video") {
                          return (
                            <div key={e.id}>
                              <h3 className="mb-2 font-display text-lg font-semibold text-brand-700">{e.title}</h3>
                              {e.summary && <p className="mb-3 text-sm">{e.summary}</p>}
                              <VideoEmbed title={e.title} url={String(e.data.url ?? "")} file={asFile(e.data.file)} poster={asFile(e.data.poster)} />
                            </div>
                          );
                        }
                        const img = asFile(e.data.gambar);
                        if (!isFilled(e.data.isi) && !img) return null;
                        return (
                          <div key={e.id} className="space-y-3">
                            {e.title.trim().toLowerCase() !== sec.label.toLowerCase() &&
                              e.title.trim().toLowerCase() !== sec.short.toLowerCase() && (
                                <h3 className="font-display text-lg font-semibold text-brand-700">{e.title}</h3>
                              )}
                            {admin && e.access === "private" && <PrivateBadge />}
                            {isFilled(e.data.isi) && <RichText text={String(e.data.isi)} />}
                            {img && <ImageGallery images={[{ url: img.url, alt: img.alt || `${e.title} — ${sec.label}` }]} />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </Reveal>
            );
          })}

          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] bg-sun-50 px-6 py-5">
              <p className="font-display text-lg font-semibold text-brand-700">Lanjutkan menelusuri hasil karya saya</p>
              <div className="flex gap-2">
                <Link href="/uts" className="btn btn-sun btn-sm">Lihat UTS</Link>
                <Link href="/uas" className="btn btn-brand btn-sm">Lihat UAS</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </>
  );
}
