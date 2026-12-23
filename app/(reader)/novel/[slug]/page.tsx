import { Suspense } from "react";

import { NovelDetailContent } from "@/components/reader/NovelDetailContent";
import { NovelDetailSkeleton } from "@/components/reader/NovelDetailSkeleton";

// Detail novel. Referensi: canvas → DetailNovel, DetailLanjut, DetailSegera.
export default function NovelPage({ params }: PageProps<"/novel/[slug]">) {
  return (
    <Suspense fallback={<NovelDetailSkeleton />}>
      <NovelDetailContent params={params} />
    </Suspense>
  );
}
