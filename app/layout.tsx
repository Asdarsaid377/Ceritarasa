import type { Metadata, Viewport } from "next";
import { Literata, Plus_Jakarta_Sans } from "next/font/google";

import { getAppIdentity } from "@/lib/data/settings";

import "./globals.css";

// Font dari sistem desain (context/ui-tokens.md): Plus Jakarta Sans untuk UI
const fontSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Literata untuk naskah bab, judul novel, dan judul bab. Sumbu opsz menyesuaikan bentuk huruf dengan ukurannya.
const fontSerif = Literata({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

// Judul tab & deskripsi dari Pengaturan (nama aplikasi, slogan) — tidak ada nama aplikasi yang ditulis mati.
// Halaman memberi judul sendiri ("Banner") → "Banner · <nama aplikasi>".
export async function generateMetadata(): Promise<Metadata> {
  const identity = await getAppIdentity();
  if (!identity) return {};
  return {
    title: { default: identity.appName, template: `%s · ${identity.appName}` },
    description: identity.tagline || undefined,
    applicationName: identity.appName,
    appleWebApp: { capable: true, title: identity.appName, statusBarStyle: "default" },
  };
}

// Warna bilah browser/PWA = token --primary (context/ui-tokens.md)
export const viewport: Viewport = {
  themeColor: "#7b2d4b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${fontSans.variable} ${fontSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
