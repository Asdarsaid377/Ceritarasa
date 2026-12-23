import { Suspense } from "react";

import { ExploreSearch } from "@/components/reader/ExploreSearch";

// Judul + kotak cari tinggal di layout agar tetap terpasang saat ?q= / ?genre= berubah.
// Referensi: canvas → Jelajah.
export default function ExploreLayout({ children }: LayoutProps<"/jelajah">) {
  return (
    <main className="flex flex-1 flex-col pt-1 pb-6">
      <h1 className="px-4 pb-3 font-serif text-[26px] leading-[34px] font-semibold">Jelajah</h1>
      <Suspense fallback={<div className="h-12" />}>
        <ExploreSearch />
      </Suspense>
      {children}
    </main>
  );
}
