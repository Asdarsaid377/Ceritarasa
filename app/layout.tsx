import type { Metadata } from "next";
import { Literata, Plus_Jakarta_Sans } from "next/font/google";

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

// Judul sementara — feature 04/21 mengganti dengan nama aplikasi dari tabel settings
export const metadata: Metadata = {
  title: "Kisahrasa",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${fontSans.variable} ${fontSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
