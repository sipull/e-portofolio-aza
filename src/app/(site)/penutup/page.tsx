import type { Metadata } from "next";
import Link from "next/link";
import { Butterfly, Flower, Leaf, Sparkle } from "@/components/site/Decor";
import { NotYet } from "@/components/site/EmptyState";
import { PrivateBadge } from "@/components/site/EntryView";
import { Icon } from "@/components/site/Icon";
import { ImageGallery } from "@/components/site/ImageGallery";
import { PageHero } from "@/components/site/PageHero";
import { pageImage, pageImageAlt } from "@/components/site/page-image";
import { Reveal } from "@/components/site/Reveal";
import { RichText } from "@/components/site/RichText";
import { VideoEmbed } from "@/components/site/VideoEmbed";
import { isAdminViewer } from "@/lib/auth";
import { getSettings, listPublic } from "@/lib/data";
import { SUBMENUS, isFilled, type FileRef } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Penutup" };

const asFile = (v: unknown): FileRef | null =>
  v && typeof v === "object" && typeof (v as FileRef).url === "string" ? (v as FileRef) : null;

const TONES: Record<string, { card: string; icon: string }> = {
  harapan: { card: "bg-sun-50 border-sun-100", icon: "bg-sun text-ink" },
  terimakasih: { card: "bg-coral-50 border-coral-100", icon: "bg-coral text-white" },
  refleksi: { card: "bg-aqua-50 border-aqua-100", icon: "bg-aqua-700 text-white" },
  komitmen: { card: "bg-leaf-50 border-leaf-100", icon: "bg-leaf-700 text-white" },
  pesan: { card: "bg-brand-50 border-brand-200", icon: "bg-brand text-white" },
};

export default async function PenutupPage() {
  const [s, admin] = await Promise.all([getSettings(), isAdminViewer()]);
  const all = await listPublic({ page: "penutup" }, admin);
  const extraVideos = all.filter((e) => e.type === "video");

  return (
    <>
      <PageHero
        eyebrow="Penutup"
        title="Terus Melangkah, Terus Bertumbuh"
        subtitle={s.closingIntro}
        image={pageImage(s, "imagePenutupHero", "/images/penutup.jpg")}
        imageAlt={pageImageAlt(s, "imagePenutupHero", "Suasana halaman sekolah")}
        waveClass="text-cream"
      />

      <div className="relative mx-auto max-w-6xl px-5 pb-28 pt-6">
        <Leaf className="anim-sway pointer-events-none absolute right-2 top-0 hidden h-12 w-12 md:block" />
        <Butterfly className="anim-flutter pointer-events-none absolute left-4 top-24 hidden h-9 w-11 lg:block" />
        <div className="grid gap-6 md:grid-cols-2">
          {SUBMENUS.penutup.map((sec, i) => {
            const list = all.filter((e) => e.type === "penutup" && e.submenu === sec.key);
            const filled = list.filter((e) => isFilled(e.data.isi) || asFile(e.data.gambar));
            const tone = TONES[sec.key] ?? TONES.pesan;
            const wide = sec.key === "refleksi" || sec.key === "pesan";
            return (
              <Reveal key={sec.key} delay={(i % 2) * 90} className={wide ? "md:col-span-2" : ""}>
                <section id={`bagian-${sec.key}`} aria-labelledby={`h-${sec.key}`} className={`relative h-full overflow-hidden rounded-[var(--radius-card)] border-2 p-6 shadow-[var(--shadow-soft)] md:p-8 ${tone.card}`}>
                  <header className="mb-4 flex items-center gap-3">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl shadow-sm ${tone.icon}`}>
                      <Icon name={sec.icon} className="h-6 w-6" />
                    </span>
                    <h2 id={`h-${sec.key}`} className="text-2xl font-semibold text-brand-700">{sec.label}</h2>
                  </header>
                  {filled.length === 0 ? (
                    <p><NotYet>Belum dilengkapi</NotYet></p>
                  ) : (
                    <div className="space-y-4">
                      {filled.map((e) => {
                        const img = asFile(e.data.gambar);
                        return (
                          <div key={e.id} className="space-y-3">
                            {e.title.trim().toLowerCase() !== sec.label.toLowerCase() && e.title.trim().toLowerCase() !== sec.short.toLowerCase() && (
                              <h3 className="font-display text-lg font-semibold text-brand">{e.title}</h3>
                            )}
                            {admin && e.access === "private" && <PrivateBadge />}
                            {isFilled(e.data.isi) && <RichText text={String(e.data.isi)} className={wide ? "text-lg" : ""} />}
                            {img && <ImageGallery images={[{ url: img.url, alt: img.alt || `${e.title}` }]} />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {sec.key === "pesan" && <Sparkle className="anim-twinkle absolute right-6 top-6 h-5 w-5 text-sun" />}
                  {sec.key === "komitmen" && <Flower className="anim-sway absolute -bottom-4 -right-3 h-14 w-14 opacity-80" />}
                </section>
              </Reveal>
            );
          })}
        </div>

        {extraVideos.length > 0 && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {extraVideos.map((v) => (
              <div key={v.id} className="card p-5">
                <h3 className="mb-3 text-lg font-semibold text-brand">{v.title}</h3>
                <VideoEmbed title={v.title} url={String(v.data.url ?? "")} file={asFile(v.data.file)} poster={asFile(v.data.poster)} />
              </div>
            ))}
          </div>
        )}

        <Reveal>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn btn-sun"><Icon name="home" className="h-5 w-5" /> Kembali ke Beranda</Link>
            <Link href="/uts" className="btn btn-outline">Lihat UTS</Link>
            <Link href="/uas" className="btn btn-outline">Lihat UAS</Link>
          </div>
        </Reveal>
      </div>
    </>
  );
}
