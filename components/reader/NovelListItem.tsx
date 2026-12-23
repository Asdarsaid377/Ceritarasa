import Link from "next/link";

import { AgeBadge } from "@/components/reader/AgeBadge";
import { NovelCover } from "@/components/reader/NovelCover";
import { StatusBadge } from "@/components/reader/StatusBadge";
import type { ExploreNovel } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

type Props = {
  novel: ExploreNovel;
  // Kata kunci pencarian aktif; tag yang memuatnya disorot
  keyword: string;
};

// Kartu daftar hasil Jelajah: sampul kecil + judul, genre, tag, badge. Referensi: canvas → Jelajah, JelajahCari.
export function NovelListItem({ novel, keyword }: Props) {
  const needle = keyword.toLocaleLowerCase("id-ID");
  return (
    <Link
      href={`/novel/${novel.slug}`}
      className="flex gap-3.5 rounded-xl border border-border bg-card p-3 text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <NovelCover title={novel.title} coverPath={novel.coverPath} size="thumb" className="h-28.5 w-19 flex-none" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.75">
        <span className="font-serif text-base leading-5.5 font-semibold">{novel.title}</span>
        {novel.genreName && <span className="text-sm leading-5 text-text-secondary">{novel.genreName}</span>}
        {novel.tags.length > 0 && (
          <span className="flex flex-wrap gap-x-1.25 text-[13px] leading-5">
            {novel.tags.map((tag, index) => {
              const matched = needle !== "" && tag.toLocaleLowerCase("id-ID").includes(needle);
              return (
                <span key={tag} className={cn(matched ? "font-bold text-primary" : "text-text-secondary")}>
                  {tag}
                  {index < novel.tags.length - 1 && ","}
                </span>
              );
            })}
          </span>
        )}
        <span className="mt-auto flex flex-wrap gap-1.5 pt-1.5">
          {novel.ageRating === "adult" && <AgeBadge variant="outline" />}
          <StatusBadge status={novel.status} />
        </span>
      </span>
    </Link>
  );
}
