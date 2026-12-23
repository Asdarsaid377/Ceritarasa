"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BackButton } from "@/components/reader/BackButton";
import { CoinIcon } from "@/components/reader/CoinIcon";
import { cn } from "@/lib/utils";

type Props = {
  appName: string;
  // null = saldo gagal dimuat
  balanceLabel: string | null;
};

// Halaman komentar novel: /novel/<slug>/komentar
export function isCommentsPath(pathname: string): boolean {
  return /^\/novel\/[^/]+\/komentar\/?$/.test(pathname);
}

// Header aplikasi pembaca. Referensi: canvas → Beranda (header sticky); DetailNovel (varian detail:
// tombol Kembali menggantikan nama aplikasi, latar surface-secondary menyatu dengan area sampul).
export function ReaderHeader({ appName, balanceLabel }: Props) {
  const pathname = usePathname();
  const detail = pathname.startsWith("/novel/");
  // Dompet menampilkan saldo besar di halaman → pil saldo disembunyikan, ada pita mode prototipe
  const wallet = pathname === "/dompet";
  // Ruang baca & halaman komentar punya header sendiri
  if (pathname.startsWith("/baca/") || isCommentsPath(pathname)) return null;

  return (
    <>
      {wallet && (
        <p className="bg-info-soft px-4 py-1.5 text-center text-[13px] leading-5 font-semibold text-info">
          Mode prototipe: pembayaran simulasi
        </p>
      )}
      <header
        className={cn(
          "sticky top-0 z-10 flex min-h-15 items-center justify-between gap-3 py-2 pr-3",
          detail ? "bg-surface-secondary pl-1" : "bg-background pl-4",
        )}
      >
        {detail ? (
          <BackButton />
        ) : (
          <Link
            href="/"
            className="min-w-0 truncate rounded-sm font-serif text-[22px] leading-[30px] font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {appName}
          </Link>
        )}
        {wallet ? (
          <span className="h-11" />
        ) : (
          <Link
            href="/dompet"
            aria-label={
              balanceLabel
                ? `Saldo ${balanceLabel}, buka Dompet`
                : "Buka Dompet"
            }
            className={cn(
              "inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full pr-3.5 pl-2.5 text-sm leading-5 font-semibold whitespace-nowrap text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              detail ? "bg-card" : "bg-surface-secondary",
            )}
          >
            <CoinIcon className="size-5 flex-none" />
            {balanceLabel ?? "Dompet"}
          </Link>
        )}
      </header>
    </>
  );
}
