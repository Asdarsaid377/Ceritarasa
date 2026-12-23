import type { Metadata } from "next";
import { Suspense } from "react";

import { WalletContent } from "@/components/reader/WalletContent";

function WalletSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat dompet" className="flex flex-col gap-8">
      <div className="h-52 animate-pulse rounded-xl bg-secondary motion-reduce:animate-none" />
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-19 animate-pulse rounded-xl bg-secondary motion-reduce:animate-none" />
      ))}
    </div>
  );
}

export const metadata: Metadata = {
  title: "Dompet",
};

// Dompet. Referensi: canvas → Dompet, DompetDiambil, DompetKosong.
export default function WalletPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 px-4 pt-1 pb-8">
      <h1 className="sr-only">Dompet</h1>
      <Suspense fallback={<WalletSkeleton />}>
        <WalletContent />
      </Suspense>
    </main>
  );
}
