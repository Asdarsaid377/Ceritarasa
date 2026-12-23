import type { Metadata } from "next";
import { Suspense } from "react";

import { RangeFilter } from "@/components/dashboard/RangeFilter";
import { SummaryContent } from "@/components/dashboard/SummaryContent";
import { SummarySkeleton } from "@/components/dashboard/SummarySkeleton";

export const metadata: Metadata = {
  title: "Ringkasan",
};

// Ringkasan dashboard. Referensi: canvas → DashRingkasan, DashRingkasanMemuat, DashRingkasanHP.
export default function DashboardSummaryPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-8 dash:px-10 dash:pt-8 dash:pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl leading-8 font-semibold">Ringkasan</h1>
        <Suspense fallback={<div aria-hidden="true" className="h-11 w-60 dash:h-10" />}>
          <RangeFilter />
        </Suspense>
      </div>
      <Suspense fallback={<SummarySkeleton />}>
        <SummaryContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
