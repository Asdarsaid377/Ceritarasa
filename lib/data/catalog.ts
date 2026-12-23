import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { banners, novels, shelves } from "@/db/schema";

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
