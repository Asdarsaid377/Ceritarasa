import type { Metadata } from "next";
import { Suspense } from "react";

import { NovelsContent } from "@/components/dashboard/NovelsContent";

export const metadata: Metadata = {
  title: "Novel",
};

// Kelola novel. Referensi: canvas → DashNovel, DashNovelForm, DashNovelHapus, DashNovelTolak, DashNovelKosong.
export default function DashboardNovelsPage() {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-8 dash:px-10 dash:pt-8 dash:pb-12">
      <Suspense fallback={<NovelsSkeleton />}>
        <NovelsContent />
      </Suspense>
    </main>
  );
}

function NovelsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat daftar novel" className="flex flex-col gap-6">
      <h1 className="text-2xl leading-8 font-semibold">Novel</h1>
      <div className="h-80 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
    </div>
  );
}
