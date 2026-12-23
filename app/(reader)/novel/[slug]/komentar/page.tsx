import type { Metadata } from "next";
import { Suspense } from "react";

import { CommentsContent } from "@/components/reader/CommentsContent";

function CommentsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat komentar" className="flex flex-col gap-8 px-4 pt-20">
      <div className="h-64 animate-pulse rounded-xl bg-secondary motion-reduce:animate-none" />
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-16 animate-pulse rounded-xl bg-secondary motion-reduce:animate-none" />
      ))}
    </div>
  );
}

export const metadata: Metadata = {
  title: "Komentar",
};

// Komentar novel. Referensi: canvas → Komentar, KomentarMenunggu.
export default function CommentsPage({ params }: PageProps<"/novel/[slug]/komentar">) {
  return (
    <Suspense fallback={<CommentsSkeleton />}>
      <CommentsContent params={params} />
    </Suspense>
  );
}
