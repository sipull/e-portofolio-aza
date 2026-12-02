import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getSettings } from "@/lib/data";
import { HEX_RE } from "@/lib/types";
import "./globals.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#1b6fb5", width: "device-width", initialScale: 1 };

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: `${s.siteName} — ${s.siteSubtitle}`, template: `%s | ${s.siteName}` },
    description: s.heroSubtitle,
    applicationName: s.siteName,
    authors: [{ name: s.ownerName }],
  };
}

/** Menyusun override token warna dari pengaturan. Hanya nilai heksadesimal tervalidasi yang dipakai. */
function themeCss(s: Record<string, string>): string {
  const map: [string, string][] = [
    ["--brand", "colorPrimary"],
    ["--aqua", "colorTeal"],
    ["--leaf", "colorLeaf"],
    ["--sun", "colorSun"],
    ["--coral", "colorCoral"],
  ];
  const decl = map
    .filter(([, k]) => HEX_RE.test(s[k] ?? ""))
    .map(([v, k]) => `${v}:${s[k]};`)
    .join("");
  return decl ? `:root{${decl}}` : "";
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const s = await getSettings();
  const css = themeCss(s);
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Poppins:wght@400;500;600;700&display=swap"
        />
        {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
