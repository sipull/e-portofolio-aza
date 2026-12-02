import { Sparkle } from "./Decor";

export function SectionHead({
  title,
  eyebrow,
  description,
  align = "center",
  id,
  tone = "brand",
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  align?: "center" | "left";
  id?: string;
  tone?: "brand" | "white";
}) {
  const center = align === "center";
  return (
    <div className={`mb-8 md:mb-10 ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      {eyebrow && (
        <p className={`mb-1 text-xs font-semibold uppercase tracking-[0.18em] ${tone === "white" ? "text-white/85" : "text-aqua-700"}`}>
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={`flex items-center gap-3 text-3xl font-semibold md:text-4xl ${center ? "justify-center" : ""} ${
          tone === "white" ? "text-white" : "text-brand"
        }`}
      >
        <Sparkle className="anim-twinkle h-4 w-4 shrink-0 text-sun" />
        <span>{title}</span>
        <Sparkle className="anim-twinkle h-4 w-4 shrink-0 text-sun [animation-delay:1.2s]" />
      </h2>
      {description && (
        <p className={`mt-3 text-base leading-relaxed ${tone === "white" ? "text-white/90" : "text-ink-soft"}`}>{description}</p>
      )}
    </div>
  );
}
