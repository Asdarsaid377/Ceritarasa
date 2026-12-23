import type { Metadata } from "next";
import { Geist } from "next/font/google";

import "./globals.css";

// Font sementara sampai referensi desain menentukan font project (lihat ui-rules.md)
const fontSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Judul sementara — feature 04/21 mengganti dengan nama aplikasi dari tabel settings
export const metadata: Metadata = {
  title: "Kisahrasa",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${fontSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
