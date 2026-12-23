import type { Metadata } from "next";
import { Suspense } from "react";

import { ChapterListContent } from "@/components/dashboard/ChapterListContent";

export const metadata: Metadata = {
  title: "Bab",
};

// Daftar bab novel. Referensi: canvas → DashBab, DashBabKosong.
export default function DashboardChaptersPage({ params }: PageProps<"/dashboard/novel/[id]/bab">) {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-8 dash:px-10 dash:pt-8 dash:pb-12">
      <Suspense fallback={<div aria-busy="true" aria-label="Memuat daftar bab" className="h-80 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />}>
        <ChapterListContent params={params} />
      </Suspense>
    </main>
  );
}
