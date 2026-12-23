"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { AgeBadge } from "@/components/reader/AgeBadge";
import { NovelCover } from "@/components/reader/NovelCover";
import type { HomeBanner, NovelCardData } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

type Props = {
  banners: HomeBanner[];
};

// Warna banner bergantian sesuai urutan, mengikuti desain (banner ke-1 primary, ke-2 secondary)
const TONES = [
  { card: "bg-primary text-primary-foreground", band: "bg-primary-hover" },
  { card: "bg-secondary text-foreground", band: "bg-secondary-hover" },
] as const;

// Kotak kartu banner (dipakai Beranda dan pratinjau form banner di dashboard)
export function bannerCardClass(index: number): string {
  return cn("relative flex min-h-51 w-full items-stretch gap-3 overflow-hidden rounded-xl px-5 pt-5", TONES[index % TONES.length].card);
}

// Isi kartu banner: judul, ajakan, sampul + pita bawah
type BannerCardData = Pick<HomeBanner, "title" | "ctaText"> & { novel: Pick<NovelCardData, "title" | "coverPath" | "ageRating"> };

export function BannerCardContent({ banner, index }: { banner: BannerCardData; index: number }) {
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-3 pb-7">
        <span className="font-serif text-[22px] leading-[29px] font-semibold text-pretty wrap-anywhere">{banner.title}</span>
        <span className="mt-auto text-sm leading-5 font-semibold text-pretty wrap-anywhere">{banner.ctaText}</span>
      </span>
      <span className="relative mb-2 w-26 flex-none self-end">
        <NovelCover title={banner.novel.title} coverPath={banner.novel.coverPath} size="banner" className="rounded-b-none" />
        {banner.novel.ageRating === "adult" && <AgeBadge className="absolute right-2 bottom-2" />}
      </span>
      <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-0 h-2", TONES[index % TONES.length].band)} />
    </>
  );
}

// Carousel banner Beranda: baris scroll-snap + titik posisi. Referensi: canvas → Beranda (section "Banner").
// Satu banner saja → lebar penuh tanpa titik.
export function BannerCarousel({ banners }: Props) {
  const rowRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const single = banners.length === 1;

  // Banner aktif = yang pusatnya paling dekat dengan pusat baris
  function handleScroll() {
    const row = rowRef.current;
    if (!row) return;
    const center = row.scrollLeft + row.clientWidth / 2;
    let nearest = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    Array.from(row.children).forEach((child, index) => {
      if (!(child instanceof HTMLElement)) return;
      const distance = Math.abs(child.offsetLeft + child.offsetWidth / 2 - center);
      if (distance < nearestDistance) {
        nearest = index;
        nearestDistance = distance;
      }
    });
    if (nearest !== active) setActive(nearest);
  }

  return (
    <section aria-label="Banner" className="flex flex-col gap-3">
      <ul
        ref={rowRef}
        onScroll={single ? undefined : handleScroll}
        className="scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-0.5"
      >
        {banners.map((banner, index) => {
          return (
            <li key={banner.id} className={cn("flex flex-none snap-center", single ? "w-full" : "w-[calc(100%-44px)]")}>
              <Link
                href={`/novel/${banner.novel.slug}`}
                className={cn(bannerCardClass(index), "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}
              >
                <BannerCardContent banner={banner} index={index} />
              </Link>
            </li>
          );
        })}
      </ul>
      {!single && (
        <div role="img" aria-label={`Banner ${active + 1} dari ${banners.length}`} className="flex justify-center gap-1.5">
          {banners.map((banner, index) => (
            <span
              key={banner.id}
              className={cn(
                "h-1.5 rounded-full transition-[width] motion-reduce:transition-none",
                index === active ? "w-5 bg-primary" : "w-1.5 bg-input",
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
