import type { Metadata } from "next";
import { Suspense } from "react";

import { TransactionsContent } from "@/components/dashboard/ReaderContentAdmin";

export const metadata: Metadata = {
  title: "Transaksi",
};

// Referensi: canvas → DashTransaksi, DashTransaksiKosong.
export default function DashboardTransactionsPage({ searchParams }: PageProps<"/dashboard/transaksi">) {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-8 dash:px-10 dash:pt-8 dash:pb-12">
      <Suspense
        fallback={
          <div aria-busy="true" aria-label="Memuat" className="flex flex-col gap-6">
            <h1 className="text-2xl leading-8 font-semibold">Transaksi</h1>
            <div className="h-80 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
          </div>
        }
      >
        <TransactionsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
