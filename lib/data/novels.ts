import "server-only";

import { asc, eq, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { chapters, genres, novels, shelves, unlocks } from "@/db/schema";

// Kelola novel di dashboard (feature 14). Pemanggil wajib sudah lolos requireAdmin().

type Result<T> = { success: true; data: T } | { success: false; error: string };

export const NOVEL_TITLE_MAX = 120;
export const NOVEL_SLUG_MAX = 80;
export const NOVEL_SYNOPSIS_MAX = 3000;
export const NOVEL_TAG_MAX = 30;
export const NOVEL_TAGS_MAX = 12;

export type AdminNovel = {
  id: string;
  slug: string;
  title: string;
  synopsis: string;
  genreId: string | null;
  genreName: string | null;
  tags: string[];
  ageRating: (typeof novels.$inferSelect)["ageRating"];
  status: (typeof novels.$inferSelect)["status"];
  coverPath: string | null;
  visible: boolean;
  publishedChapters: number;
  draftChapters: number;
};

export type GenreOption = { id: string; name: string };

// Tabel novel dashboard: semua novel (termasuk tersembunyi), terbaru di atas. Tanpa isi bab.
export async function getAdminNovels(): Promise<Result<{ novels: AdminNovel[]; genres: GenreOption[] }>> {
  await connection();
  try {
    const [rows, genreRows] = await Promise.all([
      db
        .select({
          id: novels.id,
          slug: novels.slug,
          title: novels.title,
          synopsis: novels.synopsis,
          genreId: novels.genreId,
          genreName: genres.name,
          tags: novels.tags,
          ageRating: novels.ageRating,
          status: novels.status,
          coverPath: novels.coverPath,
          visible: novels.visible,
          publishedChapters: sql<number>`count(${chapters.id}) filter (where ${chapters.state} = 'published')::int`,
          draftChapters: sql<number>`count(${chapters.id}) filter (where ${chapters.state} = 'draft')::int`,
        })
        .from(novels)
        .leftJoin(genres, eq(genres.id, novels.genreId))
        .leftJoin(chapters, eq(chapters.novelId, novels.id))
        .groupBy(novels.id, genres.name)
        .orderBy(sql`${novels.createdAt} desc`),
      db.select({ id: genres.id, name: genres.name }).from(genres).orderBy(asc(genres.sort), asc(genres.name)),
    ]);
    return { success: true, data: { novels: rows, genres: genreRows } };
  } catch (error) {
    console.error("[data/novels.getAdminNovels]", error);
    return { success: false, error: "Daftar novel gagal dimuat" };
  }
}

export type NovelInput = {
  title: string;
  slug: string;
  synopsis: string;
  genreId: string | null;
  tags: string[];
  ageRating: AdminNovel["ageRating"];
  status: AdminNovel["status"];
  visible: boolean;
};

export type NovelWriteError = "SLUG_TAKEN" | "GENRE_NOT_FOUND" | "NOT_FOUND" | "UNKNOWN";

// Kode error PostgreSQL; Drizzle membungkus error driver di `cause`.
function pgErrorCode(error: unknown): string | null {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && typeof current === "object" && current !== null; depth++) {
    if ("code" in current && typeof current.code === "string") return current.code;
    current = "cause" in current ? current.cause : null;
  }
  return null;
}

function writeError(error: unknown, where: string): NovelWriteError {
  const code = pgErrorCode(error);
  if (code === "23505") return "SLUG_TAKEN";
  if (code === "23503") return "GENRE_NOT_FOUND";
  console.error(`[data/novels.${where}]`, error);
  return "UNKNOWN";
}

export async function createNovel(
  input: NovelInput,
  coverPath: string | null,
  authorId: string,
): Promise<{ success: true; id: string } | { success: false; error: NovelWriteError }> {
  try {
    const [row] = await db
      .insert(novels)
      .values({ ...input, coverPath, authorId })
      .returning({ id: novels.id });
    return { success: true, id: row.id };
  } catch (error) {
    return { success: false, error: writeError(error, "createNovel") };
  }
}

// Ubah novel. `coverPath` undefined = sampul tidak diganti. Mengembalikan path sampul lama bila diganti (untuk dihapus).
export async function updateNovel(
  id: string,
  input: NovelInput,
  coverPath: string | undefined,
): Promise<{ success: true; previousCover: string | null } | { success: false; error: NovelWriteError }> {
  try {
    return await db.transaction(async (tx) => {
      const [current] = await tx
        .select({ coverPath: novels.coverPath })
        .from(novels)
        .where(eq(novels.id, id))
        .for("update");
      if (!current) return { success: false, error: "NOT_FOUND" } as const;
      await tx
        .update(novels)
        .set({ ...input, ...(coverPath === undefined ? {} : { coverPath }), updatedAt: new Date() })
        .where(eq(novels.id, id));
      return { success: true, previousCover: coverPath === undefined ? null : current.coverPath } as const;
    });
  } catch (error) {
    return { success: false, error: writeError(error, "updateNovel") };
  }
}

export async function setNovelVisibility(id: string, visible: boolean): Promise<boolean> {
  try {
    const rows = await db
      .update(novels)
      .set({ visible, updatedAt: new Date() })
      .where(eq(novels.id, id))
      .returning({ id: novels.id });
    return rows.length === 1;
  } catch (error) {
    console.error("[data/novels.setNovelVisibility]", error);
    return false;
  }
}

export type DeleteNovelError = "NOT_FOUND" | "HAS_UNLOCKS" | "UNKNOWN";

// Hapus novel beserta babnya (cascade: bab, banner, komentar, rak pembaca, progres, event).
// Ditolak bila ada bab yang sudah dibuka pembaca: unlocks wajib tetap ada (FK RESTRICT juga menjaga ini).
export async function deleteNovel(
  id: string,
): Promise<{ success: true; coverPath: string | null } | { success: false; error: DeleteNovelError }> {
  try {
    return await db.transaction(async (tx) => {
      const [current] = await tx
        .select({ coverPath: novels.coverPath })
        .from(novels)
        .where(eq(novels.id, id))
        .for("update");
      if (!current) return { success: false, error: "NOT_FOUND" } as const;
      const [{ unlocked }] = await tx
        .select({ unlocked: sql<number>`count(*)::int` })
        .from(unlocks)
        .innerJoin(chapters, eq(chapters.id, unlocks.chapterId))
        .where(eq(chapters.novelId, id));
      if (unlocked > 0) return { success: false, error: "HAS_UNLOCKS" } as const;
      // Rak beranda menyimpan id novel di array tanpa FK: bersihkan agar tidak ada id yatim
      await tx
        .update(shelves)
        .set({ novelIds: sql`array_remove(${shelves.novelIds}, ${id}::uuid)`, updatedAt: new Date() })
        .where(sql`${id}::uuid = any(${shelves.novelIds})`);
      await tx.delete(novels).where(eq(novels.id, id));
      return { success: true, coverPath: current.coverPath } as const;
    });
  } catch (error) {
    if (pgErrorCode(error) === "23503") return { success: false, error: "HAS_UNLOCKS" };
    console.error("[data/novels.deleteNovel]", error);
    return { success: false, error: "UNKNOWN" };
  }
}
