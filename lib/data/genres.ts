import "server-only";

import { and, asc, count, eq, ne, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db, pgErrorCode } from "@/db";
import { genres, novels } from "@/db/schema";

// Kelola genre di dashboard (feature 17). Pemanggil wajib sudah lolos requireAdmin().
// Urutan genre = urutan chip saringan di Jelajah.

export const GENRE_NAME_MAX = 40;

export type AdminGenre = { id: string; name: string; novelCount: number };

export async function getAdminGenres(): Promise<{ success: true; data: AdminGenre[] } | { success: false; error: string }> {
  await connection();
  try {
    const rows = await db
      .select({ id: genres.id, name: genres.name, novelCount: count(novels.id) })
      .from(genres)
      .leftJoin(novels, eq(novels.genreId, genres.id))
      .groupBy(genres.id)
      .orderBy(asc(genres.sort), asc(genres.createdAt));
    return { success: true, data: rows };
  } catch (error) {
    console.error("[data/genres.getAdminGenres]", error);
    return { success: false, error: "Daftar genre gagal dimuat" };
  }
}

export type GenreWriteError = "DUPLICATE" | "NOT_FOUND" | "UNKNOWN";

// Tambah (id null, masuk urutan terakhir) atau ganti nama genre. Nama kembar ditolak tanpa beda huruf besar/kecil.
export async function saveGenre(id: string | null, name: string): Promise<{ success: true } | { success: false; error: GenreWriteError }> {
  try {
    const [clash] = await db
      .select({ id: genres.id })
      .from(genres)
      .where(and(sql`lower(${genres.name}) = lower(${name})`, id ? ne(genres.id, id) : undefined))
      .limit(1);
    if (clash) return { success: false, error: "DUPLICATE" };
    if (id === null) {
      await db.insert(genres).values({ name, sort: sql`(select coalesce(max(${genres.sort}), -1) + 1 from ${genres})` });
      return { success: true };
    }
    const rows = await db.update(genres).set({ name }).where(eq(genres.id, id)).returning({ id: genres.id });
    return rows.length === 1 ? { success: true } : { success: false, error: "NOT_FOUND" };
  } catch (error) {
    if (pgErrorCode(error) === "23505") return { success: false, error: "DUPLICATE" };
    console.error("[data/genres.saveGenre]", error);
    return { success: false, error: "UNKNOWN" };
  }
}
