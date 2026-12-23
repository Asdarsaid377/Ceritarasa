import { BookX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageNotice } from "@/components/reader/PageNotice";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
};

// URL yang tidak cocok dengan route mana pun, dan notFound() di luar aplikasi pembaca (termasuk dashboard untuk
// non-admin — sengaja tanpa sidebar). Dikirim bersama setiap route, jadi tetap Server Component tanpa data.
// Tanpa artboard: dibangun dari ui-rules.md + ui-tokens.md atas izin user (2026-12-23).
export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col bg-surface-secondary text-foreground">
      <main className="mx-auto flex w-full max-w-120 flex-1 flex-col bg-background ring-1 ring-border">
        <PageNotice
          icon={BookX}
          title="Halaman tidak ditemukan"
          text="Tautannya mungkin salah ketik, atau halamannya sudah tidak ada."
        >
          <Link href="/" className={cn(buttonVariants(), "hover:bg-primary-hover")}>
            Kembali ke Beranda
          </Link>
        </PageNotice>
      </main>
    </div>
  );
}
