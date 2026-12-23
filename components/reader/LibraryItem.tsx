import Link from "next/link";

import { AgeBadge } from "@/components/reader/AgeBadge";
import { NovelCover } from "@/components/reader/NovelCover";
import { StatusBadge } from "@/components/reader/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import type { LibraryEntry } from "@/lib/data/library";
import { cn } from "@/lib/utils";

type Props = {
  entry: LibraryEntry;
  // Novel teratas yang sedang dibaca: tombol utama terisi, sisanya garis
  primary: boolean;
};

// Satu novel di Rak saya: sampul, judul, bab terakhir dibaca + progres, tombol Lanjut/Mulai baca.
// Referensi: canvas → Rak.
export function LibraryItem({ entry, primary }: Props) {
  const novelHref = `/novel/${entry.slug}`;
  const readHref = entry.lastRead
    ? `/baca/${entry.slug}/${entry.lastRead.no}`
    : entry.firstChapterNo !== null
      ? `/baca/${entry.slug}/${entry.firstChapterNo}`
      : null;
  const filled = primary && entry.lastRead !== null;

  return (
    <li className="flex gap-4 rounded-xl border border-border bg-card p-3.5 text-card-foreground">
      <Link
        href={novelHref}
        aria-label={`Buka halaman ${entry.title}`}
        className="relative w-22 flex-none self-start rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <NovelCover title={entry.title} coverPath={entry.coverPath} size="shelf" />
        {entry.ageRating === "adult" && <AgeBadge className="absolute right-1.5 bottom-1.5" />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="font-serif text-base leading-5.5 font-semibold">
          <Link href={novelHref} className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            {entry.title}
          </Link>
        </h2>
        {entry.totalChapters === 0 ? (
          <>
            {entry.status === "coming_soon" && (
              <div className="flex">
                <StatusBadge status={entry.status} />
              </div>
            )}
            <p className="text-sm leading-5 text-pretty text-text-secondary">Bab pertama sedang disiapkan.</p>
          </>
        ) : entry.lastRead ? (
          <>
            <p className="text-sm leading-5 text-pretty text-text-secondary">
              Terakhir dibaca: Bab {entry.lastRead.no} · {entry.lastRead.title}
            </p>
            <div className="mt-0.5 flex items-center gap-2.5">
              <div
                role="progressbar"
                aria-label="Progres baca"
                aria-valuemin={0}
                aria-valuemax={entry.totalChapters}
                aria-valuenow={entry.lastRead.ordinal}
                className="h-1 flex-1 rounded-full bg-secondary"
              >
                <div
                  className="h-1 rounded-full bg-primary"
                  style={{ width: `${Math.round((entry.lastRead.ordinal / entry.totalChapters) * 100)}%` }}
                />
              </div>
              <span className="flex-none text-[13px] leading-4.5 text-text-secondary">
                {entry.lastRead.ordinal} dari {entry.totalChapters} bab
              </span>
            </div>
          </>
        ) : (
          <p className="text-sm leading-5 text-text-secondary">Belum mulai dibaca</p>
        )}
        {readHref && (
          <div className="mt-auto flex pt-1.5">
            <Link
              href={readHref}
              className={cn(
                buttonVariants({ variant: filled ? "default" : "outline", size: "sm" }),
                "w-full",
                filled ? "hover:bg-primary-hover" : "hover:bg-accent",
              )}
            >
              {entry.lastRead ? "Lanjut baca" : "Mulai baca"}
            </Link>
          </div>
        )}
      </div>
    </li>
  );
}
