import Link from "next/link";
import { Butterfly, Cloud } from "@/components/site/Decor";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function NotFound() {
  const s = await getSettings();
  return (
    <>
      <SiteHeader siteName={s.siteName} subtitle={s.siteSubtitle} />
      <main className="relative mx-auto max-w-2xl px-5 py-24 text-center">
        <Cloud className="anim-drift absolute left-4 top-10 h-12 w-24 text-brand-100" />
        <Butterfly className="anim-flutter absolute right-10 top-16 h-10 w-12" />
        <p className="font-display text-8xl font-bold text-sun">404</p>
        <h1 className="mt-2 text-3xl font-semibold text-brand">Halaman tidak ditemukan</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-soft">
          Halaman yang Anda cari tidak tersedia, sudah dipindahkan, atau tidak memiliki izin akses.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-sun">Kembali ke Beranda</Link>
          <Link href="/cari" className="btn btn-outline">Cari konten</Link>
        </div>
      </main>
      <SiteFooter s={s} />
    </>
  );
}
