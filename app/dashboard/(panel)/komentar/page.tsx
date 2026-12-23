import type { Metadata } from "next";
import { Suspense } from "react";

import { CommentsAdminContent } from "@/components/dashboard/CommentsContentAdmin";

export const metadata: Metadata = {
  title: "Komentar",
};

// Referensi: canvas → DashKomentar, DashKomentarSemua, DashKomentarHapus, DashKomentarKosong.
export default function DashboardCommentsPage({ searchParams }: PageProps<"/dashboard/komentar">) {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-8 dash:px-10 dash:pt-8 dash:pb-12">
      <Suspense
        fallback={
          <div aria-busy="true" aria-label="Memuat" className="flex flex-col gap-6">
            <h1 className="text-2xl leading-8 font-semibold">Komentar</h1>
            <div className="h-80 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
          </div>
        }
      >
        <CommentsAdminContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
