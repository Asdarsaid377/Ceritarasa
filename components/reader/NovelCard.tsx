import Link from "next/link";

import { AgeBadge } from "@/components/reader/AgeBadge";
import { NovelCover } from "@/components/reader/NovelCover";
import { StatusBadge } from "@/components/reader/StatusBadge";
import type { NovelCardData } from "@/lib/data/catalog";

type Props = {
  novel: NovelCardData;
};

// Kartu novel di rak horizontal (lebar 140px). Referensi: canvas → Beranda, rak "Mulai dari sini".
export function NovelCard({ novel }: Props) {
  return (
    <Link
      href={`/novel/${novel.slug}`}
      className="flex w-35 flex-none flex-col rounded-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="relative mb-2.5 block">
        <NovelCover title={novel.title} coverPath={novel.coverPath} size="card" className="shadow-cover" />
        {novel.ageRating === "adult" && <AgeBadge className="absolute right-2 bottom-2" />}
      </span>
      <span className="mb-2 line-clamp-2 font-serif text-base leading-5.5 font-semibold">{novel.title}</span>
      <span className="mt-auto flex">
        <StatusBadge status={novel.status} />
      </span>
    </Link>
  );
}
