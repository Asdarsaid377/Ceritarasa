"use client";

import { CloudOff } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

type Props = {
  error: unknown;
  retry: () => void;
};

// Galat tak terduga di halaman dashboard. Di dalam (panel) — layout sudah lolos requireAdmin(), jadi sidebar aman
// tetap tampil. Pola kotak = empty state dashboard (min-h-105, ui-registry.md). Pesan asli tidak ditampilkan.
export default function DashboardError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-8 dash:px-10 dash:pt-8 dash:pb-12">
      <div className="flex min-h-105 flex-1 rounded-xl border border-border bg-card">
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
          <CloudOff aria-hidden="true" strokeWidth={1.6} className="size-11 text-primary" />
          <h1 className="mt-2 text-xl leading-7 font-semibold text-balance">Halaman gagal dimuat</h1>
          <p className="mb-3 max-w-[20em] text-balance text-text-secondary">
            Ada gangguan di server. Perubahan yang sudah tersimpan tidak hilang.
          </p>
          <Button className="hover:bg-primary-hover" onClick={() => retry()}>
            Coba lagi
          </Button>
        </div>
      </div>
    </main>
  );
}
