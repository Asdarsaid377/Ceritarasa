import { Suspense } from "react";

import { ReadingContent } from "@/components/reader/ReadingContent";
import { ReadingSkeleton } from "@/components/reader/ReadingSkeleton";

// Ruang baca. Referensi: canvas → BacaTerang, BacaKrem, BacaGelap, BacaPengaturan, BabTerkunci.
export default function ReadingPage({ params }: PageProps<"/baca/[novelSlug]/[no]">) {
  return (
    <Suspense fallback={<ReadingSkeleton />}>
      <ReadingContent params={params} />
    </Suspense>
  );
}
