import { BookX } from "lucide-react";
import Link from "next/link";

import { PageNotice } from "@/components/reader/PageNotice";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// notFound() di halaman pembaca (novel/bab tidak ada atau belum terbit). Tampil di dalam shell (header + nav bawah),
// jadi tetap di balik gerbang usia. Tanpa artboard: dari ui-rules.md + ui-tokens.md atas izin user (2026-12-23).
export default function ReaderNotFound() {
  return (
    <main className="flex flex-1 flex-col">
      <PageNotice
        icon={BookX}
        title="Cerita tidak ditemukan"
        text="Mungkin tautannya salah, atau ceritanya sudah tidak tersedia."
      >
        <Link href="/jelajah" className={cn(buttonVariants(), "hover:bg-primary-hover")}>
          Jelajahi cerita
        </Link>
      </PageNotice>
    </main>
  );
}
