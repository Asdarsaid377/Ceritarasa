import { BookOpen, Check, Lock } from "lucide-react";
import Link from "next/link";

import type { ChapterListItem } from "@/lib/data/catalog";
import { coinsToRupiah, type RupiahRange } from "@/lib/pricing";
import { cn, formatCoins, formatRupiahRange } from "@/lib/utils";

type Props = {
  novelSlug: string;
  chapters: ChapterListItem[];
  lastReadChapterId: string | null;
  rupiahRate: RupiahRange | null;
};

const BADGES = {
  free: { label: "Gratis", Icon: BookOpen, className: "bg-success-soft text-success" },
  unlocked: { label: "Terbuka", Icon: Check, className: "bg-primary-soft text-primary" },
  locked: { label: "Terkunci", Icon: Lock, className: "bg-muted text-text-secondary" },
} as const;

// Daftar bab terbit dengan status per pembaca. Referensi: canvas → DetailNovel, DetailLanjut (Daftar bab).
export function ChapterList({ novelSlug, chapters, lastReadChapterId, rupiahRate }: Props) {
  return (
    <ol className="border-b border-border">
      {chapters.map((chapter) => {
        const state = chapter.price === 0 ? "free" : chapter.unlocked ? "unlocked" : "locked";
        const { label, Icon, className } = BADGES[state];
        const lastRead = chapter.id === lastReadChapterId;
        let note: string | null = null;
        if (lastRead) note = "Terakhir dibaca";
        else if (state === "unlocked") note = "Sudah dibeli";
        else if (state === "locked") {
          note = formatCoins(chapter.price);
          if (rupiahRate) note += ` · ${formatRupiahRange(coinsToRupiah(chapter.price, rupiahRate))}`;
        }

        return (
          <li key={chapter.id} className="border-t border-border">
            <Link
              href={`/baca/${novelSlug}/${chapter.no}`}
              className="flex min-h-17 items-center gap-3 py-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="w-5 flex-none font-serif text-lg leading-6 font-semibold text-muted-foreground">
                {chapter.no}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="leading-5.5 font-medium text-pretty">{chapter.title}</span>
                {note && (
                  <span
                    className={cn(
                      "text-sm leading-5",
                      lastRead ? "font-semibold text-primary" : "text-text-secondary",
                    )}
                  >
                    {note}
                  </span>
                )}
              </span>
              <span
                className={cn(
                  "inline-flex h-6 flex-none items-center gap-1 rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap",
                  className,
                )}
              >
                <Icon aria-hidden="true" strokeWidth={1.8} className="size-3.5" />
                {label}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
