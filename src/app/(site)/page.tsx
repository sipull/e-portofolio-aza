import { SmartImage } from "@/components/site/SmartImage";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/site/Avatar";
import { pageImage, pageImageAlt } from "@/components/site/page-image";
import { Butterfly, Cloud, Flower, Leaf, SunShape, Sparkle, Wave } from "@/components/site/Decor";
import { EntryView } from "@/components/site/EntryView";
import { Icon } from "@/components/site/Icon";
import { Reveal } from "@/components/site/Reveal";
import { SectionHead } from "@/components/site/SectionHead";
import { NotYet } from "@/components/site/EmptyState";
import { isAdminViewer } from "@/lib/auth";
import { getSettings, listPublic } from "@/lib/data";
import { SUBMENUS, hrefForCycle, isFilled, type IconName } from "@/lib/types";

export const dynamic = "force-dynamic";

function Band({
  id,
  bg,
  wave,
  children,
  className = "pb-16 pt-14 md:pb-20 md:pt-16",
}: {
  id?: string;
  bg: string;
  wave: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative ${bg} ${className}`}>
      <div className="pointer-events-none absolute inset-x-0 top-0 -translate-y-[calc(100%-1px)]" aria-hidden="true">
        <Wave className={wave} />
      </div>
      <div className="mx-auto max-w-6xl px-5">{children}</div>
    </section>
  );
}

const CYCLE_TONES = [
  { card: "bg-brand-50 border-brand-200", badge: "bg-brand text-white", icon: "bg-white text-brand", icn: "compass" as IconName },
  { card: "bg-aqua-50 border-aqua-100", badge: "bg-aqua-700 text-white", icon: "bg-white text-aqua-700", icn: "book" as IconName },
  { card: "bg-leaf-50 border-leaf-100", badge: "bg-leaf-700 text-white", icon: "bg-white text-leaf-700", icn: "sprout" as IconName },
  { card: "bg-coral-50 border-coral-100", badge: "bg-coral-600 text-white", icon: "bg-white text-coral-600", icn: "star" as IconName },
];

export default async function HomePage() {
  const [s, admin] = await Promise.all([getSettings(), isAdminViewer()]);
  const [siklusAll, perjalanan, videos] = await Promise.all([
    listPublic({ type: "siklus" }, admin),
    listPublic({ type: "perjalanan" }, admin),
    listPublic({ type: "video", page: "beranda" }, admin),
  ]);
  const siklus = [...siklusAll].sort((a, b) => (a.cycle ?? 0) - (b.cycle ?? 0));

  const words = s.heroTitle.split(" ");
  const mid = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(" ");
  const line2 = words.slice(mid).join(" ");

  const showCycles = s.showHomeCycles === "1";
  const showExplore = s.showHomeExplore === "1";
  const showJourney = s.showHomeJourney === "1";
  const showVideos = s.showHomeVideos === "1" && videos.length > 0;
  const showClosing = s.showHomeClosing === "1";

  const hrefExplore = showExplore ? "#jelajah" : "/uts";
  const hrefJourney = showJourney ? "#perjalanan" : showCycles ? "#siklus" : "/uts";

  const facts: { icon: IconName; text: string }[] = [
    { icon: "cap", text: s.program },
    { icon: "school", text: s.university },
    { icon: "flag", text: `PPL: ${s.pplSchool}` },
  ];
  if (siklus.length > 0) facts.push({ icon: "compass", text: `${siklus.length} Siklus PPL` });

  return (
    <>
      {/* ===================== HERO ===================== */}
      <section className="relative isolate overflow-hidden" aria-labelledby="judul-beranda">
        <div className="relative min-h-[640px] md:min-h-[700px] lg:min-h-[740px]">
          <SmartImage
            src={pageImage(s, "imageHero", "/images/hero.jpg")}
            alt={pageImageAlt(s, "imageHero", "Lingkungan sekolah dasar yang asri: gedung sekolah, taman, dan murid yang membawa buku")}
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[60%_bottom]"
          />
          <div className="absolute inset-x-0 top-0 -z-10 h-3/4 bg-gradient-to-b from-white/90 via-white/45 to-transparent" />
          <Cloud className="anim-drift pointer-events-none absolute [z-index:-5] left-[6%] top-24 hidden h-12 w-24 text-white/90 md:block" />
          <Cloud className="anim-drift pointer-events-none absolute [z-index:-5] right-[8%] top-16 hidden h-10 w-20 text-white/80 [animation-delay:-6s] md:block" />
          <Butterfly className="anim-flutter pointer-events-none absolute [z-index:-5] left-[18%] top-[46%] hidden h-9 w-11 md:block" />
          <Sparkle className="anim-twinkle pointer-events-none absolute [z-index:-5] left-[24%] top-16 h-5 w-5 text-sun" />
          <Sparkle className="anim-twinkle pointer-events-none absolute [z-index:-5] right-[22%] top-28 h-4 w-4 text-sun [animation-delay:1s]" />

          <div className="relative mx-auto max-w-4xl px-5 pb-28 pt-12 text-center md:pt-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -inset-y-4 [z-index:-1] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.72)_0%,rgba(255,255,255,0.38)_48%,transparent_74%)]"
            />
            <p className="chip mx-auto mb-4 bg-white/95 shadow-sm">
              <Icon name="cap" className="h-3.5 w-3.5" /> {s.program}
            </p>
            <h1 id="judul-beranda" className="text-[2.6rem] font-semibold leading-[1.05] sm:text-6xl md:text-7xl">
              <span className="block text-brand [text-shadow:0_2px_0_rgba(255,255,255,0.9)]">{line1}</span>
              <span className="block text-aqua-700 [text-shadow:0_2px_0_rgba(255,255,255,0.9)]">{line2}</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base font-medium leading-relaxed text-ink [text-shadow:0_1px_0_rgba(255,255,255,0.9)] md:text-lg">
              {s.heroSubtitle}
            </p>
            <p className="mt-4 font-display text-xl font-semibold text-brand-700 [text-shadow:0_1px_0_rgba(255,255,255,0.9)]">
              {s.ownerName}
            </p>
            <p className="text-sm font-semibold tracking-wide text-aqua-700 [text-shadow:0_1px_0_rgba(255,255,255,0.9)]">{s.tagline}</p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
              <Link href={hrefExplore} className="btn btn-sun w-full text-base sm:w-auto">
                <Icon name="compass" className="h-5 w-5" /> {s.btnPrimary}
              </Link>
              <Link href="/profil" className="btn btn-outline w-full text-base sm:w-auto">
                <Icon name="user" className="h-5 w-5" /> {s.btnSecondary}
              </Link>
              <Link href={hrefJourney} className="btn btn-aqua w-full text-base sm:w-auto">
                <Icon name="flag" className="h-5 w-5" /> {s.btnTertiary}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SAPAAN & IDENTITAS ===================== */}
      <Band bg="bg-cream" wave="text-cream" className="pb-16 pt-0 md:pb-20">
        <Reveal className="relative z-10 -mt-14 mb-14 md:-mt-16">
          <ul className="card mx-auto grid max-w-5xl gap-x-6 gap-y-3 rounded-[2rem] px-6 py-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan identitas">
            {facts.map((f) => (
              <li key={f.text} className="flex items-center gap-3 text-sm font-semibold text-ink">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sun-100 text-sun-600">
                  <Icon name={f.icon} className="h-5 w-5" />
                </span>
                <span className="leading-snug">{f.text}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
          <Reveal className="relative mx-auto w-full max-w-md">
            <Flower className="anim-sway absolute -left-5 -top-5 z-10 h-14 w-14" />
            <Leaf className="anim-sway absolute -bottom-4 -right-4 z-10 h-14 w-14" />
            <div className="rotate-[-2deg] overflow-hidden rounded-[2rem] border-[8px] border-white bg-white shadow-[0_24px_40px_-20px_rgba(27,111,181,0.55)]">
              <SmartImage
                src={pageImage(s, "imageHomePhoto", "/images/sapaan.jpg")}
                alt={pageImageAlt(s, "imageHomePhoto", "Dokumentasi kegiatan belajar di sekolah")}
                width={800}
                height={800}
                sizes="(min-width:1024px) 448px, 90vw"
                className="h-auto w-full"
              />
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="card p-6 md:p-8">
              <div className="flex items-center gap-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-sun shadow-md">
                  <Avatar s={s} className="h-full w-full" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-aqua-700">Halo, saya</p>
                  <p className="font-display text-3xl font-semibold leading-tight text-brand">{s.ownerName}</p>
                  <p className="text-sm text-ink-soft">Calon guru profesional sekolah dasar</p>
                </div>
              </div>
              <div className="mt-5">
                {isFilled(s.homeDescription) ? (
                  <p className="leading-relaxed">{s.homeDescription}</p>
                ) : (
                  <NotYet />
                )}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="chip">{s.university}</span>
                <span className="chip">PPL: {s.pplSchool}</span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/profil" className="btn btn-brand btn-sm">
                  Kenali saya lebih jauh <Icon name="arrow" className="h-4 w-4" />
                </Link>
                {showJourney && (
                  <Link href="#perjalanan" className="btn btn-outline btn-sm">
                    Perjalanan PPG
                  </Link>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </Band>

      {/* ===================== SIKLUS PPL ===================== */}
      {showCycles && (
        <Band id="siklus" bg="bg-white" wave="text-white">
          <SectionHead
            eyebrow="Praktik Pengalaman Lapangan"
            title="Siklus PPL"
            description={`Empat siklus praktik pembelajaran di ${s.pplSchool}. Pilih siklus untuk membuka produk terpilih beserta dokumennya.`}
          />
          {siklus.length === 0 ? (
            <p className="text-center"><NotYet>Kartu siklus belum dilengkapi.</NotYet></p>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {siklus.map((c, i) => {
                const t = CYCLE_TONES[i % CYCLE_TONES.length];
                const n = c.cycle ?? i + 1;
                return (
                  <li key={c.id}>
                    <Reveal delay={i * 80} className="h-full">
                      <article className={`card-hover flex h-full flex-col rounded-[var(--radius-card)] border-2 p-6 shadow-[var(--shadow-soft)] ${t.card}`}>
                        <div className="flex items-center justify-between">
                          <span className={`grid h-12 w-12 place-items-center rounded-2xl font-display text-2xl font-bold ${t.badge}`}>{n}</span>
                          <span className={`grid h-11 w-11 place-items-center rounded-full ${t.icon}`}>
                            <Icon name={t.icn} className="h-5 w-5" />
                          </span>
                        </div>
                        <h3 className="mt-4 text-xl font-semibold text-brand-700">{c.title}</h3>
                        <p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink-soft">{n === 1 ? "Menuju UTS" : "Menuju UAS"}</p>
                        <p className="mt-3 flex-1 text-sm leading-relaxed">{c.summary || <NotYet />}</p>
                        {isFilled(c.data.fokus) && (
                          <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-sm">
                            <span className="font-semibold">Fokus:</span> {String(c.data.fokus)}
                          </p>
                        )}
                        <Link href={hrefForCycle(n)} className="btn btn-outline btn-sm mt-5 self-start">
                          Buka Siklus {n} <Icon name="arrow" className="h-4 w-4" />
                        </Link>
                      </article>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          )}
        </Band>
      )}

      {/* ===================== JELAJAHI UTS & UAS ===================== */}
      {showExplore && (
        <Band id="jelajah" bg="bg-brand-50" wave="text-brand-50">
          <SectionHead
            eyebrow="Jelajahi Portofolio"
            title="UTS & UAS"
            description="Setiap produk terpilih ditelusuri melalui enam submenu: identitas, rancangan, materi, media, asesmen, dan refleksi."
          />
          <div className="grid gap-6 lg:grid-cols-2">
            {(
              [
                { page: "uts", title: "UTS — Siklus 1", text: "Satu produk pembelajaran terbaik dipilih dari tiga pembelajaran pada Siklus 1.", img: pageImage(s, "imageUtsCard", "/images/uts.jpg"), alt: pageImageAlt(s, "imageUtsCard", "Dokumentasi perancangan pembelajaran"), cycles: [1] },
                { page: "uas", title: "UAS — Siklus 2, 3, dan 4", text: "Tiga produk terbaik, satu dari setiap siklus, dapat dibandingkan dan dipilih tanpa kehilangan konteks submenu.", img: pageImage(s, "imageUasCard", "/images/uas.jpg"), alt: pageImageAlt(s, "imageUasCard", "Dokumentasi praktik pembelajaran di kelas"), cycles: [2, 3, 4] },
              ] as const
            ).map((x, i) => (
              <Reveal key={x.page} delay={i * 100}>
                <article className="card card-hover flex h-full flex-col overflow-hidden">
                  <div className="relative h-44 md:h-52">
                    <SmartImage src={x.img} alt={x.alt} fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />
                    <span className="absolute left-4 top-4 chip bg-white/95 text-brand">{x.page.toUpperCase()}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-2xl font-semibold text-brand">{x.title}</h3>
                    <p className="mt-2 leading-relaxed">{x.text}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {SUBMENUS[x.page].map((m) => (
                        <li key={m.key}>
                          <Link
                            href={`/${x.page}?menu=${m.key}${x.page === "uas" ? "&siklus=2" : ""}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-sun-100"
                          >
                            <Icon name={m.icon} className="h-3.5 w-3.5" /> {m.short}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex flex-wrap gap-2 pt-6">
                      {x.cycles.length === 1 ? (
                        <Link href="/uts" className="btn btn-sun">Buka halaman UTS <Icon name="arrow" className="h-4 w-4" /></Link>
                      ) : (
                        x.cycles.map((c) => (
                          <Link key={c} href={`/uas?siklus=${c}`} className="btn btn-sun btn-sm">
                            Siklus {c}
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Band>
      )}

      {/* ===================== PERJALANAN BELAJAR ===================== */}
      {showJourney && (
        <Band id="perjalanan" bg="bg-aqua-50" wave="text-aqua-50">
          <SectionHead eyebrow="Perjalanan PPG" title="Perjalanan Belajar" description="Tahapan perjalanan saya sebagai calon guru profesional." />
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
            <Reveal className="relative">
              <SunShape className="anim-float absolute -right-3 -top-6 z-10 h-16 w-16" />
              <div className="overflow-hidden rounded-[2rem] border-[8px] border-white shadow-[0_24px_40px_-22px_rgba(20,163,154,0.7)]">
                <SmartImage
                  src={pageImage(s, "imageHomeJourney", "/images/kebun.jpg")}
                  alt={pageImageAlt(s, "imageHomeJourney", "Dokumentasi kegiatan belajar di lingkungan sekolah")}
                  width={1176}
                  height={504}
                  sizes="(min-width:1024px) 520px, 90vw"
                  className="h-64 w-full object-cover md:h-80"
                />
              </div>
            </Reveal>
            {perjalanan.length === 0 ? (
              <p><NotYet>Tahapan perjalanan belum dilengkapi.</NotYet></p>
            ) : (
              <ol className="relative space-y-5 border-l-4 border-dashed border-aqua/50 pl-7">
                {perjalanan.map((p, i) => (
                  <li key={p.id} className="relative">
                    <Reveal delay={i * 70}>
                      <span className="absolute -left-[2.62rem] top-4 grid h-8 w-8 place-items-center rounded-full border-4 border-white bg-sun font-display text-sm font-bold text-ink shadow">
                        {i + 1}
                      </span>
                      <div className="card px-5 py-4">
                        {isFilled(p.data.periode) && <p className="text-xs font-bold uppercase tracking-wider text-aqua-700">{String(p.data.periode)}</p>}
                        <h3 className="text-lg font-semibold text-brand">{p.title}</h3>
                        {p.summary && <p className="mt-1 text-sm leading-relaxed">{p.summary}</p>}
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </Band>
      )}

      {/* ===================== VIDEO (opsional) ===================== */}
      {showVideos && (
        <Band id="video" bg="bg-cream" wave="text-cream">
          <SectionHead eyebrow="Dokumentasi" title="Video Pembelajaran" />
          <div className="grid gap-6 md:grid-cols-2">
            {videos.map((v) => (
              <Reveal key={v.id}>
                <EntryView entry={v} admin={admin} />
              </Reveal>
            ))}
          </div>
        </Band>
      )}

      {/* ===================== PESAN PENUTUP ===================== */}
      {showClosing && (
        <Band bg="bg-sun-50" wave="text-sun-50" className="pb-20 pt-14 md:pb-24 md:pt-16">
          <Reveal>
            <div className="card relative mx-auto max-w-3xl overflow-hidden px-6 py-10 text-center md:px-12">
              <Flower className="anim-sway absolute -left-4 -top-4 h-16 w-16 opacity-90" petal="var(--coral)" />
              <Flower className="anim-sway absolute -bottom-5 -right-3 h-16 w-16 opacity-90" petal="var(--aqua)" />
              <Icon name="heart" className="mx-auto h-9 w-9 text-coral" />
              <h2 className="mt-3 text-3xl font-semibold text-brand">{s.homeClosingTitle}</h2>
              <p className="mx-auto mt-3 max-w-xl leading-relaxed">{s.homeClosingText}</p>
              <Link href="/penutup" className="btn btn-sun mt-6">
                Baca halaman Penutup <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </Band>
      )}
    </>
  );
}
