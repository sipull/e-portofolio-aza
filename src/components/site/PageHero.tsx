import type { ReactNode } from "react";
import { SmartImage } from "@/components/site/SmartImage";

export type PageHeroProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  image: string;
  imageAlt: string;
  waveClass?: string;
  children?: ReactNode;
};

export function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt,
  waveClass = "text-cream",
  children,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-brand-900 text-white">
      <div className="absolute inset-0">
        <SmartImage
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/70 via-brand-900/60 to-brand-900/90" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-28 md:pb-24 md:pt-32">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-sun">
          {eyebrow}
        </p>
        <h1 className="max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/90 md:text-lg">
            {subtitle}
          </p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className={`pointer-events-none block h-10 w-full md:h-14 ${waveClass}`}
      >
        <path
          fill="currentColor"
          d="M0,32 C320,72 640,0 960,32 C1200,56 1360,48 1440,32 L1440,72 L0,72 Z"
        />
      </svg>
    </section>
  );
}
