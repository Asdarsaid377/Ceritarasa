import type { Metadata } from "next";
import { Suspense } from "react";

import { ChapterEditorContent } from "@/components/dashboard/ChapterEditorContent";

export const metadata: Metadata = {
  title: "Ubah bab",
};

// Editor bab. Referensi: canvas → DashEditor.
export default function DashboardEditChapterPage({ params, searchParams }: PageProps<"/dashboard/novel/[id]/bab/[babId]">) {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-8 dash:px-10 dash:pt-8 dash:pb-12">
      <Suspense fallback={<div aria-busy="true" aria-label="Memuat editor" className="h-120 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />}>
        <ChapterEditorContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
