"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { genres } from "@/db/schema";
import { GENRE_NAME_MAX, saveGenre } from "@/lib/data/genres";
import { moveItem } from "@/lib/data/ordering";
import { requireAdmin } from "@/lib/session";

// Kelola genre (feature 17). Semua action wajib requireAdmin(); saringan Jelajah langsung mengikuti.

type ActionResult = { success: true } | { success: false; error: string };

const genreSchema = z.object({
  id: z.uuid().nullable(),
  name: z.string().trim().min(1, "Isi nama genre.").max(GENRE_NAME_MAX, `Nama genre paling banyak ${GENRE_NAME_MAX} karakter.`),
});

export async function saveGenreAction(input: { id: string | null; name: string }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = genreSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Isian tidak valid." };
  const result = await saveGenre(parsed.data.id, parsed.data.name);
  if (!result.success) {
    if (result.error === "DUPLICATE") return { success: false, error: "Genre ini sudah ada." };
    if (result.error === "NOT_FOUND") return { success: false, error: "Genre ini sudah tidak ada. Muat ulang halaman." };
    return { success: false, error: "Genre gagal disimpan. Coba lagi." };
  }
  revalidatePath("/", "layout");
  return { success: true };
}

const moveSchema = z.object({ id: z.uuid(), direction: z.enum(["up", "down"]) });

export async function moveGenreAction(input: { id: string; direction: "up" | "down" }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = moveSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  const result = await moveItem(genres, parsed.data.id, parsed.data.direction);
  if (!result.success) return { success: false, error: "Urutan gagal diubah. Coba lagi." };
  revalidatePath("/", "layout");
  return { success: true };
}
