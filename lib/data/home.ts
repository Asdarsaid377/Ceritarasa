import "server-only";

import { asc, eq, inArray, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db, pgErrorCode } from "@/db";
import { banners, genres, novels, shelves } from "@/db/schema";

// Kelola isi Beranda di dashboard (feature 16): banner & rak. Pemanggil wajib sudah lolos requireAdmin().
// Beranda pembaca membaca tabel yang sama lewat getHomeContent() di lib/data/catalog.ts.

type Result<T> = { success: true; data: T } | { success: false; error: string };

export const BANNER_TEXT_MAX = 60;
export const SHELF_TITLE_MAX = 60;
export const SHELF_NOVELS_MAX = 30;

// Novel yang bisa dipilih di form banner/rak (semua novel, termasuk yang tersembunyi)
export type HomeNovelOption = {
  id: string;
  title: string;
  coverPath: string | null;
  ageRating: (typeof novels.$inferSelect)["ageRating"];
  status: (typeof novels.$inferSelect)["status"];
  genreName: string | null;
  visible: boolean;
};

async function novelOptions(): Promise<HomeNovelOption[]> {
  return db
    .select({
      id: novels.id,
      title: novels.title,
      coverPath: novels.coverPath,
      ageRating: novels.ageRating,
      status: novels.status,
      genreName: genres.name,
      visible: novels.visible,
    })
    .from(novels)
    .leftJoin(genres, eq(genres.id, novels.genreId))
    .orderBy(asc(novels.title));
}

export type AdminBanner = { id: string; novelId: string; title: string; ctaText: string; visible: boolean };

export async function getAdminBanners(): Promise<Result<{ banners: AdminBanner[]; novels: HomeNovelOption[] }>> {
  await connection();
  try {
    const [rows, options] = await Promise.all([
      db
        .select({ id: banners.id, novelId: banners.novelId, title: banners.title, ctaText: banners.ctaText, visible: banners.visible })
        .from(banners)
        .orderBy(asc(banners.sort), asc(banners.createdAt)),
      novelOptions(),
    ]);
    return { success: true, data: { banners: rows, novels: options } };
  } catch (error) {
    console.error("[data/home.getAdminBanners]", error);
    return { success: false, error: "Daftar banner gagal dimuat" };
  }
}

export type AdminShelf = { id: string; title: string; novelIds: string[]; visible: boolean };

export async function getAdminShelves(): Promise<Result<{ shelves: AdminShelf[]; novels: HomeNovelOption[] }>> {
  await connection();
  try {
    const [rows, options] = await Promise.all([
      db
        .select({ id: shelves.id, title: shelves.title, novelIds: shelves.novelIds, visible: shelves.visible })
        .from(shelves)
        .orderBy(asc(shelves.sort), asc(shelves.createdAt)),
      novelOptions(),
    ]);
    // id novel yang sudah tidak ada dibuang dari tampilan (kolom array tanpa FK)
    const known = new Set(options.map((novel) => novel.id));
    return {
      success: true,
      data: { shelves: rows.map((row) => ({ ...row, novelIds: row.novelIds.filter((id) => known.has(id)) })), novels: options },
    };
  } catch (error) {
    console.error("[data/home.getAdminShelves]", error);
    return { success: false, error: "Daftar rak gagal dimuat" };
  }
}

export type HomeWriteError = "NOT_FOUND" | "NOVEL_NOT_FOUND" | "UNKNOWN";

type WriteResult = { success: true } | { success: false; error: HomeWriteError };

export type BannerInput = { novelId: string; title: string; ctaText: string; visible: boolean };

// Banner baru masuk di urutan terakhir
export async function saveBanner(id: string | null, input: BannerInput): Promise<WriteResult> {
  try {
    if (id === null) {
      await db.insert(banners).values({
        ...input,
        sort: sql`(select coalesce(max(${banners.sort}), -1) + 1 from ${banners})`,
      });
      return { success: true };
    }
    const rows = await db.update(banners).set(input).where(eq(banners.id, id)).returning({ id: banners.id });
    return rows.length === 1 ? { success: true } : { success: false, error: "NOT_FOUND" };
  } catch (error) {
    if (pgErrorCode(error) === "23503") return { success: false, error: "NOVEL_NOT_FOUND" };
    console.error("[data/home.saveBanner]", error);
    return { success: false, error: "UNKNOWN" };
  }
}

export type ShelfInput = { title: string; novelIds: string[]; visible: boolean };

// Rak baru masuk di urutan terakhir. Semua id novel wajib ada (kolom array tanpa FK → dicek di sini).
export async function saveShelf(id: string | null, input: ShelfInput): Promise<WriteResult> {
  try {
    if (input.novelIds.length > 0) {
      const found = await db.select({ id: novels.id }).from(novels).where(inArray(novels.id, input.novelIds));
      if (found.length !== input.novelIds.length) return { success: false, error: "NOVEL_NOT_FOUND" };
    }
    if (id === null) {
      await db.insert(shelves).values({
        ...input,
        sort: sql`(select coalesce(max(${shelves.sort}), -1) + 1 from ${shelves})`,
      });
      return { success: true };
    }
    const rows = await db.update(shelves).set(input).where(eq(shelves.id, id)).returning({ id: shelves.id });
    return rows.length === 1 ? { success: true } : { success: false, error: "NOT_FOUND" };
  } catch (error) {
    console.error("[data/home.saveShelf]", error);
    return { success: false, error: "UNKNOWN" };
  }
}

type Orderable = typeof banners | typeof shelves;

export async function setVisibility(table: Orderable, id: string, visible: boolean): Promise<WriteResult> {
  try {
    const rows = await db.update(table).set({ visible }).where(eq(table.id, id)).returning({ id: table.id });
    return rows.length === 1 ? { success: true } : { success: false, error: "NOT_FOUND" };
  } catch (error) {
    console.error("[data/home.setVisibility]", error);
    return { success: false, error: "UNKNOWN" };
  }
}

// Naik/turun satu posisi. Urutan seluruh daftar ditulis ulang 0..n-1 dalam satu transaksi
// (baris dikunci), sehingga nilai `sort` ganda/berlubang dari data lama ikut rapi.
export async function moveItem(table: Orderable, id: string, direction: "up" | "down"): Promise<WriteResult> {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx
        .select({ id: table.id })
        .from(table)
        .orderBy(asc(table.sort), asc(table.createdAt))
        .for("update");
      const index = rows.findIndex((row) => row.id === id);
      if (index === -1) return { success: false, error: "NOT_FOUND" } as const;
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= rows.length) return { success: true } as const;
      const order = rows.map((row) => row.id);
      [order[index], order[target]] = [order[target], order[index]];
      for (const [sort, rowId] of order.entries()) {
        await tx.update(table).set({ sort }).where(eq(table.id, rowId));
      }
      return { success: true } as const;
    });
  } catch (error) {
    console.error("[data/home.moveItem]", error);
    return { success: false, error: "UNKNOWN" };
  }
}
