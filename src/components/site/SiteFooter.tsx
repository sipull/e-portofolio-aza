import Link from "next/link";
import { Logo, Wave } from "./Decor";
import { Icon } from "./Icon";
import { MAIN_NAV, type Settings } from "@/lib/types";

export function SiteFooter({ s }: { s: Settings }) {
  const contact = s.showContact === "1" && (s.contactEmail || s.contactPhone || s.contactLink);
  return (
    <footer className="relative mt-0 text-white">
      <Wave className="absolute inset-x-0 top-0 -translate-y-[calc(100%-1px)] text-aqua-700" />
      <div className="bg-aqua-700">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-8 pt-4 md:grid-cols-[1.4fr_1fr_1.2fr_1.1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-2xl bg-white p-1.5">
                <Logo className="h-9 w-9" />
              </span>
              <p className="font-display text-xl font-semibold">{s.siteName}</p>
            </div>
            <p className="mt-3 text-sm font-semibold text-sun">{s.tagline}</p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/90">{s.footerText}</p>
          </div>

          <nav aria-label="Navigasi footer">
            <p className="mb-3 font-display text-base font-semibold text-sun">Jelajahi</p>
            <ul className="space-y-2 text-sm">
              {MAIN_NAV.map((n) => (
                <li key={n.key}>
                  <Link href={n.href} className="text-white/95 underline-offset-4 hover:underline">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/cari" className="text-white/95 underline-offset-4 hover:underline">
                  Pencarian
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="mb-3 font-display text-base font-semibold text-sun">Identitas</p>
            <ul className="space-y-2 text-sm text-white/95">
              <li className="flex gap-2"><Icon name="user" className="mt-0.5 h-4 w-4 shrink-0" />{s.ownerName}</li>
              <li className="flex gap-2"><Icon name="cap" className="mt-0.5 h-4 w-4 shrink-0" />{s.program}</li>
              <li className="flex gap-2"><Icon name="school" className="mt-0.5 h-4 w-4 shrink-0" />{s.university}</li>
              <li className="flex gap-2"><Icon name="flag" className="mt-0.5 h-4 w-4 shrink-0" />PPL: {s.pplSchool}</li>
            </ul>
          </div>

          <div>
            <p className="mb-3 font-display text-base font-semibold text-sun">Kontak</p>
            {contact ? (
              <ul className="space-y-2 text-sm text-white/95">
                {s.contactEmail && (
                  <li className="flex gap-2">
                    <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0" />
                    <a className="break-all underline-offset-4 hover:underline" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a>
                  </li>
                )}
                {s.contactPhone && (
                  <li className="flex gap-2">
                    <Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{s.contactPhone}</span>
                  </li>
                )}
                {s.contactLink && (
                  <li className="flex gap-2">
                    <Icon name="link" className="mt-0.5 h-4 w-4 shrink-0" />
                    <a className="break-all underline-offset-4 hover:underline" href={s.contactLink} target="_blank" rel="noopener noreferrer">
                      Tautan profesional
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="text-sm text-white/85">Informasi kontak belum dilengkapi.</p>
            )}
          </div>
        </div>

        <div className="border-t border-white/20">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-4 text-xs text-white/90 md:flex-row md:items-center md:justify-between">
            <p>{s.footerCopyright}</p>
            {s.showPrivacyNote === "1" && (
              <p className="flex items-center gap-1.5">
                <Icon name="lock" className="h-3.5 w-3.5" />
                Sebagian dokumen bersifat terbatas dan hanya dapat diakses dengan izin pemilik.
              </p>
            )}
            <Link href="/admin" className="underline-offset-4 hover:underline">Masuk admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
