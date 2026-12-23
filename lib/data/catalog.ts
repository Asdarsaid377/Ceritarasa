import "server-only";

import { and, asc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { connection } from "next/server";
import { z } from "zod";

import { db } from "@/db";
import {
  banners,
  chapters,
  coinPackages,
  genres,
  libraryItems,
  novels,
  progress,
  shelves,
  unlocks,
} from "@/db/schema";
import { rupiahPerCoinRange, type RupiahRange } from "@/lib/pricing";

// Data minimal untuk kartu novel di rak/grid — tanpa sinopsis atau isi bab
export type NovelCardData = {
  id: string;
  slug: string;
  title: string;
  coverPath: string | null;
  ageRating: (typeof novels.$inferSelect)["ageRating"];
  status: (typeof novels.$inferSelect)["status"];
};

export type HomeBanner = {
  id: string;
  title: string;
  ctaText: string;
  novel: NovelCardData;
};

export type HomeShelf = {
  id: string;
  title: string;
  novels: NovelCardData[];
};

type HomeContentResult =
  | { success: true; data: { banners: HomeBanner[]; shelves: HomeShelf[] } }
  | { success: false; error: string };

const novelCardColumns = {
  id: novels.id,
  slug: novels.slug,
  title: novels.title,
  coverPath: novels.coverPath,
  ageRating: novels.ageRating,
  status: novels.status,
};

// Isi Beranda: banner & rak yang tampil, berurutan `sort`. Isi rak mengikuti urutan `novel_ids`;
// novel tersembunyi / sudah dihapus dilewati, dan rak tanpa novel yang tampil tidak ditampilkan.
export async function getHomeContent(): Promise<HomeContentResult> {
  await connection();
  try {
    const [bannerRows, shelfRows] = await Promise.all([
      db
        .select({ id: banners.id, title: banners.title, ctaText: banners.ctaText, novel: novelCardColumns })
        .from(banners)
        .innerJoin(novels, eq(banners.novelId, novels.id))
        .where(and(eq(banners.visible, true), eq(novels.visible, true)))
        .orderBy(asc(banners.sort), asc(banners.createdAt)),
      db
        .select({ id: shelves.id, title: shelves.title, novelIds: shelves.novelIds })
        .from(shelves)
        .where(eq(shelves.visible, true))
        .orderBy(asc(shelves.sort), asc(shelves.createdAt)),
    ]);

    const shelfNovelIds = [...new Set(shelfRows.flatMap((shelf) => shelf.novelIds))];
    const shelfNovels =
      shelfNovelIds.length === 0
        ? []
        : await db
            .select(novelCardColumns)
            .from(novels)
            .where(and(inArray(novels.id, shelfNovelIds), eq(novels.visible, true)));
    const novelsById = new Map(shelfNovels.map((novel) => [novel.id, novel]));

    const homeShelves = shelfRows
      .map((shelf) => ({
        id: shelf.id,
        title: shelf.title,
        novels: shelf.novelIds.flatMap((id) => novelsById.get(id) ?? []),
      }))
      .filter((shelf) => shelf.novels.length > 0);

    return { success: true, data: { banners: bannerRows, shelves: homeShelves } };
  } catch (error) {
    console.error("[data/catalog.getHomeContent]", error);
    return { success: false, error: "Beranda gagal dimuat" };
  }
}

export type Genre = { id: string; name: string };

export type ExploreNovel = NovelCardData & {
  genreName: string | null;
  tags: string[];
};

export type ExploreFilters = {
  q: string;
  genreId: string | null;
};

type ExploreResult =
  | { success: true; data: { genres: Genre[]; activeGenreId: string | null; novels: ExploreNovel[] } }
  | { success: false; error: string };

// Batas hasil agar query tetap ringan; katalog rilis tertutup jauh di bawah angka ini
const EXPLORE_LIMIT = 100;

const firstValue = (value: unknown) => (Array.isArray(value) ? value[0] : value);

// Search params Jelajah dari URL (input tak tepercaya): nilai salah → diabaikan, bukan error
const exploreParamsSchema = z.object({
  q: z.preprocess(firstValue, z.string().trim().max(100).catch("")).default(""),
  genre: z.preprocess(firstValue, z.uuid().nullable().catch(null)).default(null),
});

export function parseExploreParams(params: Record<string, string | string[] | undefined>): ExploreFilters {
  const parsed = exploreParamsSchema.parse(params);
  return { q: parsed.q, genreId: parsed.genre };
}

// % _ \ dalam kata kunci dicari sebagai huruf biasa, bukan wildcard LIKE
function containsPattern(keyword: string): string {
  return `%${keyword.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

// Jelajah: genre urut `sort` + novel tampil yang judul ATAU salah satu tag-nya memuat kata kunci
// (tanpa beda huruf besar/kecil), difilter genre. Genre yang tidak dikenal diabaikan (= Semua).
export async function searchNovels(filters: ExploreFilters): Promise<ExploreResult> {
  await connection();
  try {
    const genreRows = await db
      .select({ id: genres.id, name: genres.name })
      .from(genres)
      .orderBy(asc(genres.sort), asc(genres.name));
    const activeGenreId = genreRows.some((genre) => genre.id === filters.genreId) ? filters.genreId : null;

    const conditions: SQL[] = [eq(novels.visible, true)];
    if (activeGenreId) conditions.push(eq(novels.genreId, activeGenreId));
    if (filters.q) {
      const pattern = containsPattern(filters.q);
      const keywordMatch = or(
        ilike(novels.title, pattern),
        sql`exists (select 1 from unnest(${novels.tags}) as tag where tag ilike ${pattern})`,
      );
      if (keywordMatch) conditions.push(keywordMatch);
    }

    const novelRows = await db
      .select({ ...novelCardColumns, genreName: genres.name, tags: novels.tags })
      .from(novels)
      .leftJoin(genres, eq(novels.genreId, genres.id))
      .where(and(...conditions))
      .orderBy(asc(novels.title))
      .limit(EXPLORE_LIMIT);

    return { success: true, data: { genres: genreRows, activeGenreId, novels: novelRows } };
  } catch (error) {
    console.error("[data/catalog.searchNovels]", error);
    return { success: false, error: "Jelajah gagal dimuat" };
  }
}

export type ChapterListItem = {
  id: string;
  no: number;
  title: string;
  price: number;
  // Sudah dibuka pembaca ini (ada baris `unlocks`)
  unlocked: boolean;
};

export type NovelDetail = NovelCardData & {
  synopsis: string;
  tags: string[];
  wordCount: number;
  genreName: string | null;
  // Hanya bab `published`, urut nomor. Tanpa isi bab.
  chapters: ChapterListItem[];
  // Bab terakhir yang dibaca (dari `progress`), bila masih terbit
  lastReadChapterId: string | null;
  saved: boolean;
  // Rupiah per koin dari paket aktif; null bila tidak ada paket aktif
  rupiahRate: RupiahRange | null;
};

type NovelDetailResult =
  | { success: true; data: NovelDetail | null }
  | { success: false; error: string };

// Halaman detail: novel tampil berdasarkan slug + daftar bab terbit + status per pembaca
// (bab yang sudah dibuka, terakhir dibaca, tersimpan). `data: null` = tidak ada / disembunyikan.
// Isi bab tidak pernah di-select di sini — isi bab hanya lewat gate di lib/data/chapters.ts.
export async function getNovelDetail(slug: string, readerId: string | null): Promise<NovelDetailResult> {
  await connection();
  try {
    const [novel] = await db
      .select({
        ...novelCardColumns,
        synopsis: novels.synopsis,
        tags: novels.tags,
        wordCount: novels.wordCount,
        genreName: genres.name,
      })
      .from(novels)
      .leftJoin(genres, eq(novels.genreId, genres.id))
      .where(and(eq(novels.slug, slug), eq(novels.visible, true)))
      .limit(1);
    if (!novel) return { success: true, data: null };

    const publishedOfNovel = and(eq(chapters.novelId, novel.id), eq(chapters.state, "published"));
    const [chapterRows, packageRows, unlockedRows, progressRows, savedRows] = await Promise.all([
      db
        .select({ id: chapters.id, no: chapters.no, title: chapters.title, price: chapters.price })
        .from(chapters)
        .where(publishedOfNovel)
        .orderBy(asc(chapters.no)),
      db
        .select({ coins: coinPackages.coins, bonus: coinPackages.bonus, priceIdr: coinPackages.priceIdr })
        .from(coinPackages)
        .where(eq(coinPackages.active, true)),
      readerId
        ? db
            .select({ chapterId: unlocks.chapterId })
            .from(unlocks)
            .innerJoin(chapters, eq(unlocks.chapterId, chapters.id))
            .where(and(eq(unlocks.readerId, readerId), eq(chapters.novelId, novel.id)))
        : Promise.resolve([]),
      readerId
        ? db
            .select({ chapterId: progress.chapterId })
            .from(progress)
            .where(and(eq(progress.readerId, readerId), eq(progress.novelId, novel.id)))
            .limit(1)
        : Promise.resolve([]),
      readerId
        ? db
            .select({ novelId: libraryItems.novelId })
            .from(libraryItems)
            .where(and(eq(libraryItems.readerId, readerId), eq(libraryItems.novelId, novel.id)))
            .limit(1)
        : Promise.resolve([]),
    ]);

    const unlockedIds = new Set(unlockedRows.map((row) => row.chapterId));
    const chapterList = chapterRows.map((chapter) => ({ ...chapter, unlocked: unlockedIds.has(chapter.id) }));
    const lastReadId = progressRows[0]?.chapterId ?? null;

    return {
      success: true,
      data: {
        ...novel,
        chapters: chapterList,
        lastReadChapterId: chapterList.some((chapter) => chapter.id === lastReadId) ? lastReadId : null,
        saved: savedRows.length > 0,
        rupiahRate: rupiahPerCoinRange(packageRows),
      },
    };
  } catch (error) {
    console.error("[data/catalog.getNovelDetail]", error);
    return { success: false, error: "Novel gagal dimuat" };
  }
}
