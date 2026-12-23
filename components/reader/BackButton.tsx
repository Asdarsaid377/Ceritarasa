"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Bagian Navigation API yang dipakai (belum ada di semua browser; tanpa itu → Link ke Beranda)
type NavigationLike = {
  currentEntry: { index: number } | null;
  entries: () => { url: string | null }[];
};

function previousEntryIsInApp(): boolean {
  const navigation = (window as Window & { navigation?: NavigationLike }).navigation;
  const index = navigation?.currentEntry?.index ?? 0;
  if (!navigation || index < 1) return false;
  const previousUrl = navigation.entries()[index - 1]?.url;
  return previousUrl ? new URL(previousUrl).origin === window.location.origin : false;
}

// Tombol Kembali di header detail: kembali ke halaman sebelumnya di aplikasi (Jelajah tetap dengan
// pencarian & posisinya), atau ke `fallbackHref` (default Beranda) bila halaman dibuka langsung dari luar.
export function BackButton({ fallbackHref = "/" }: { fallbackHref?: string }) {
  const router = useRouter();
  return (
    <Link
      href={fallbackHref}
      aria-label="Kembali"
      onClick={(event) => {
        if (previousEntryIsInApp()) {
          event.preventDefault();
          router.back();
        }
      }}
      className="flex size-11 items-center justify-center rounded-lg text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <ArrowLeft aria-hidden="true" strokeWidth={1.8} className="size-5.5" />
    </Link>
  );
}
