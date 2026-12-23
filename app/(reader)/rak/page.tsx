import type { Metadata } from "next";
import { Suspense } from "react";

import { LibraryContent } from "@/components/reader/LibraryContent";

function LibrarySkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat rak" className="flex flex-col gap-3 px-4">
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-40 animate-pulse rounded-xl bg-secondary motion-reduce:animate-none" />
      ))}
    </div>
  );
}

export const metadata: Metadata = {
  title: "Rak",
};

// Rak saya: novel yang disimpan pembaca. Referensi: canvas → Rak, RakKosong.
export default function LibraryPage() {
  return (
    <main className="flex flex-1 flex-col pt-1 pb-8">
      <h1 className="px-4 pb-4 font-serif text-[26px] leading-[34px] font-semibold">Rak saya</h1>
      <Suspense fallback={<LibrarySkeleton />}>
        <LibraryContent />
      </Suspense>
    </main>
  );
}
