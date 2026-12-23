import { Library } from "lucide-react";
import Link from "next/link";

import { LibraryItem } from "@/components/reader/LibraryItem";
import { ReloadButton } from "@/components/reader/ReloadButton";
import { buttonVariants } from "@/components/ui/button";
import { getLibrary } from "@/lib/data/library";
import { getReader } from "@/lib/session";
import { cn } from "@/lib/utils";

// Isi Rak saya. Referensi: canvas → Rak (berisi), RakKosong.
export async function LibraryContent() {
  const reader = await getReader();
  const result = await getLibrary(reader?.id ?? null);

  if (!result.success) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-12 text-center">
        <h2 className="text-xl leading-7 font-semibold">Rak gagal dimuat</h2>
        <p className="mb-3 text-text-secondary">Ada gangguan di server kami. Coba muat ulang sebentar lagi.</p>
        <ReloadButton label="Muat ulang" />
      </div>
    );
  }

  if (result.data.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
        <Library aria-hidden="true" strokeWidth={1.6} className="size-11 text-primary" />
        <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">Rakmu masih kosong</h2>
        <p className="mb-3 max-w-[20em] text-balance text-text-secondary">
          Simpan cerita yang menarik, nanti kamu tinggal lanjut dari sini.
        </p>
        <Link href="/jelajah" className={cn(buttonVariants(), "hover:bg-primary-hover")}>
          Jelajahi cerita
        </Link>
      </div>
    );
  }

  const firstReading = result.data.findIndex((entry) => entry.lastRead !== null);
  return (
    <ul className="flex flex-col gap-3 px-4">
      {result.data.map((entry, index) => (
        <LibraryItem key={entry.id} entry={entry} primary={index === firstReading} />
      ))}
    </ul>
  );
}
