"use client";

import { CloudOff } from "lucide-react";
import { useEffect } from "react";

import { PageNotice } from "@/components/reader/PageNotice";
import { Button } from "@/components/ui/button";

type Props = {
  error: unknown;
  retry: () => void;
};

// Galat tak terduga di halaman pembaca. Shell (header + nav) tetap tampil. Pesan asli tidak pernah ditampilkan
// (bisa memuat detail server); cukup dicatat di konsol. Tanpa artboard: dari ui-rules.md + ui-tokens.md.
export default function ReaderError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col">
      <PageNotice icon={CloudOff} title="Halaman gagal dimuat" text="Ada gangguan di server kami. Coba lagi sebentar lagi.">
        <Button className="hover:bg-primary-hover" onClick={() => retry()}>
          Coba lagi
        </Button>
      </PageNotice>
    </main>
  );
}
