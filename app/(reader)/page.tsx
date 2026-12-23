import { Suspense } from "react";

import { HomeContent } from "@/components/reader/HomeContent";
import { HomeSkeleton } from "@/components/reader/HomeSkeleton";

// Beranda: banner & rak dari dashboard. Referensi: canvas → Beranda, BerandaKosong, BerandaMemuat.
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col gap-8 pt-2 pb-12.5">
      <h1 className="sr-only">Beranda</h1>
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
