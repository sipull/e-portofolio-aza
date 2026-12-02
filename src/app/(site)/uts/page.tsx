import type { Metadata } from "next";
import { Icon } from "@/components/site/Icon";
import { PageHero } from "@/components/site/PageHero";
import { SubmenuTabs, Workspace } from "@/components/site/Workspace";
import { pageImage, pageImageAlt } from "@/components/site/page-image";
import { isAdminViewer } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { getCycleBundle } from "@/lib/data";
import { SUBMENUS } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "UTS — Produk Terpilih Siklus 1" };

export default async function UtsPage({ searchParams }: { searchParams: Promise<{ menu?: string }> }) {
  const sp = await searchParams;
  const menu = SUBMENUS.uts.some((m) => m.key === sp.menu) ? (sp.menu as string) : "identitas";
  const [admin, s] = await Promise.all([isAdminViewer(), getSettings()]);
  const bundle = await getCycleBundle(1, admin);

  return (
    <>
      <PageHero
        eyebrow="Ujian Tengah Semester • Siklus 1"
        title="Produk Terbaik Siklus 1"
        subtitle="Satu produk pembelajaran terbaik yang dipilih dari tiga pembelajaran pada Siklus 1, ditelusuri mulai dari perancangan, materi, media, asesmen, hingga refleksi."
        image={pageImage(s, "imageUtsHero", "/images/uts.jpg")}
        imageAlt={pageImageAlt(s, "imageUtsHero", "Suasana perancangan pembelajaran")}
      >
        <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-brand-100 bg-white/95 px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm">
          <Icon name="idcard" className="h-4 w-4 shrink-0" />
          <span className="truncate">{bundle.product ? bundle.product.title : "Produk terpilih belum tersedia"}</span>
        </p>
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-8 px-5 pb-28 pt-4">
        <SubmenuTabs page="uts" active={menu} cycle={1} />
        <Workspace page="uts" cycle={1} menu={menu} bundle={bundle} admin={admin} />
      </div>
    </>
  );
}
