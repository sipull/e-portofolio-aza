import type { ReactNode } from "react";
import { Icon } from "./Icon";
import type { IconName } from "@/lib/types";

/** Keadaan kosong yang informatif ("Belum dilengkapi"), bukan konten rekaan. */
export function EmptyState({
  title = "Belum dilengkapi",
  description,
  icon = "folder",
  compact = false,
  children,
}: {
  title?: string;
  description?: string;
  icon?: IconName;
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={`rounded-[var(--radius-card)] border-2 border-dashed border-brand-200 bg-white/70 text-center ${
        compact ? "px-5 py-6" : "px-6 py-12"
      }`}
      role="status"
    >
      <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <p className="font-display text-lg font-semibold text-brand-700">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function NotYet({ children = "Belum dilengkapi" }: { children?: ReactNode }) {
  return <span className="text-sm italic text-ink-soft">{children}</span>;
}
