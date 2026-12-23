import { Suspense } from "react";

import { ExploreContent } from "@/components/reader/ExploreContent";
import { ExploreSkeleton } from "@/components/reader/ExploreSkeleton";

// Jelajah: cari judul/tag + filter genre lewat search params. Referensi: canvas → Jelajah, JelajahCari, JelajahKosong.
export default function ExplorePage({ searchParams }: PageProps<"/jelajah">) {
  return (
    <Suspense fallback={<ExploreSkeleton />}>
      <ExploreContent searchParams={searchParams} />
    </Suspense>
  );
}
