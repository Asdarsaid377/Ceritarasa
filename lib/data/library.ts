import "server-only";

import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { chapters, libraryItems, novels, progress } from "@/db/schema";
import type { NovelCardData } from "@/lib/data/catalog";

type SetSavedResult = { success: true; data: { saved: boolean } } | { success: false; error: string };

// Simpan / hapus novel dari "Rak saya". Idempoten: simpan dua kali atau hapus yang tidak ada tetap sukses.
// Hanya novel yang tampil yang bisa disimpan; menghapus selalu boleh.
export async function setNovelSaved(readerId: string, novelId: string, saved: boolean): Promise<SetSavedResult> {
  try {
    if (!saved) {
      await db
        .delete(libraryItems)
        .where(and(eq(libraryItems.readerId, readerId), eq(libraryItems.novelId, novelId)));
      return { success: true, data: { saved: false } };
    }

    const [novel] = await db
      .select({ id: novels.id })
      .from(novels)
      .where(and(eq(novels.id, novelId), eq(novels.visible, true)))
      .limit(1);
    if (!novel) return { success: false, error: "NOVEL_NOT_FOUND" };

    await db.insert(libraryItems).values({ readerId, novelId }).onConflictDoNothing();
    return { success: true, data: { saved: true } };
  } catch (error) {
    console.error("[data/library.setNovelSaved]", error);
    return { success: false, error: "Rak gagal diperbarui" };
  }
}

export type LibraryEntry = NovelCardData & {
  // Bab terbit novel ini
  totalChapters: number;
  firstChapterNo: number | null;
  // Bab terakhir dibaca (masih terbit); `ordinal` = urutannya di antara bab terbit (untuk "4 dari 6 bab")
  lastRead: { no: number; title: string; ordinal: number } | null;
};

type LibraryResult = { success: true; data: LibraryEntry[] } | { success: false; error: string };

// Rak saya: novel tersimpan yang masih tampil, digabung dengan progress. Urutan: yang terakhir
// dibaca (atau disimpan) lebih dulu. readerId null → rak kosong.
export async function getLibrary(readerId: string | null): Promise<LibraryResult> {
  await connection();
  if (!readerId) return { success: true, data: [] };
  try {
    const items = await db
      .select({
        id: novels.id,
        slug: novels.slug,
        title: novels.title,
        coverPath: novels.coverPath,
        ageRating: novels.ageRating,
        status: novels.status,
        lastChapterId: progress.chapterId,
      })
      .from(libraryItems)
      .innerJoin(novels, and(eq(libraryItems.novelId, novels.id), eq(novels.visible, true)))
      .leftJoin(progress, and(eq(progress.readerId, readerId), eq(progress.novelId, novels.id)))
      .where(eq(libraryItems.readerId, readerId))
      .orderBy(desc(sql`coalesce(${progress.updatedAt}, ${libraryItems.createdAt})`), asc(novels.title));
    if (items.length === 0) return { success: true, data: [] };

    const published = await db
      .select({ id: chapters.id, novelId: chapters.novelId, no: chapters.no, title: chapters.title })
      .from(chapters)
      .where(
        and(
          inArray(
            chapters.novelId,
            items.map((item) => item.id),
          ),
          eq(chapters.state, "published"),
        ),
      )
      .orderBy(asc(chapters.no));

    return {
      success: true,
      data: items.map(({ lastChapterId, ...novel }) => {
        const list = published.filter((chapter) => chapter.novelId === novel.id);
        const index = list.findIndex((chapter) => chapter.id === lastChapterId);
        return {
          ...novel,
          totalChapters: list.length,
          firstChapterNo: list[0]?.no ?? null,
          lastRead: index >= 0 ? { no: list[index].no, title: list[index].title, ordinal: index + 1 } : null,
        };
      }),
    };
  } catch (error) {
    console.error("[data/library.getLibrary]", error);
    return { success: false, error: "Rak gagal dimuat" };
  }
}
