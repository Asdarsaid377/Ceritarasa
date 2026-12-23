"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  CHAPTER_BODY_MAX,
  CHAPTER_NO_MAX,
  CHAPTER_PRICE_MAX,
  CHAPTER_TITLE_MAX,
  deleteChapter,
  recordReadingEvent,
  saveChapter,
  saveReadingProgress,
  type ChapterWriteError,
} from "@/lib/data/chapters";
import { getReader, requireAdmin } from "@/lib/session";

type ActionResult = { success: true } | { success: false; error: string };

const progressSchema = z.object({ chapterId: z.uuid(), position: z.number().int().min(0).max(1000) });
const eventSchema = z.object({
  chapterId: z.uuid(),
  type: z.enum(["chapter_view", "chapter_finish", "unlock_prompt"]),
});

// Dipanggil ruang baca saat menggulir (dengan jeda). Id pembaca dari sesi; tanpa sesi → diabaikan.
export async function saveProgressAction(input: { chapterId: string; position: number }): Promise<ActionResult> {
  const parsed = progressSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  const reader = await getReader();
  if (!reader) return { success: false, error: "NO_SESSION" };
  return saveReadingProgress(reader.id, parsed.data.chapterId, parsed.data.position);
}

// Event funnel bab (lihat, selesai, layar buka bab). Server memvalidasi jenis event terhadap status bab.
export async function recordReadingEventAction(input: {
  chapterId: string;
  type: "chapter_view" | "chapter_finish" | "unlock_prompt";
}): Promise<ActionResult> {
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  const reader = await getReader();
  if (!reader) return { success: false, error: "NO_SESSION" };
  return recordReadingEvent(reader.id, parsed.data.chapterId, parsed.data.type);
}

// ─── Dashboard: kelola bab (feature 15) ─────────────────────────────────────────────────────────────

const chapterSchema = z
  .object({
    novelId: z.uuid(),
    chapterId: z.uuid().nullable(),
    no: z.number().int("Nomor bab harus bilangan bulat.").min(1, "Nomor bab mulai dari 1.").max(CHAPTER_NO_MAX, `Nomor bab paling besar ${CHAPTER_NO_MAX}.`),
    title: z.string().trim().min(1, "Isi judul bab.").max(CHAPTER_TITLE_MAX, `Judul paling banyak ${CHAPTER_TITLE_MAX} karakter.`),
    // Baris kosong di tepi dibuang; isi di tengah dibiarkan apa adanya (teks polos)
    body: z.string().max(CHAPTER_BODY_MAX, `Naskah paling banyak ${CHAPTER_BODY_MAX.toLocaleString("id-ID")} karakter.`).transform((value) => value.trim()),
    price: z.number().int("Harga harus bilangan bulat.").min(0, "Harga tidak boleh negatif.").max(CHAPTER_PRICE_MAX, `Harga paling besar ${CHAPTER_PRICE_MAX} koin.`),
    publish: z.boolean(),
  })
  .refine((value) => !value.publish || value.body !== "", { message: "Naskah masih kosong. Tulis isinya sebelum terbit.", path: ["body"] });

const CHAPTER_MESSAGES: Record<ChapterWriteError, string> = {
  NOT_FOUND: "Bab atau novel ini sudah tidak ada. Kembali ke daftar bab.",
  NO_TAKEN: "Nomor bab ini sudah dipakai bab lain. Ganti nomornya.",
  ALREADY_PUBLISHED: "Bab yang sudah terbit tidak bisa dikembalikan ke draf.",
  UNKNOWN: "Bab gagal disimpan. Coba lagi.",
};

type SaveChapterResult = { success: true; id: string; published: boolean } | { success: false; error: string };

// Simpan draf / terbitkan bab. Lihat DashEditor.
export async function saveChapterAction(input: {
  novelId: string;
  chapterId: string | null;
  no: number;
  title: string;
  body: string;
  price: number;
  publish: boolean;
}): Promise<SaveChapterResult> {
  await requireAdmin();
  const parsed = chapterSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Isian tidak valid." };
  const { novelId, chapterId, ...values } = parsed.data;
  const result = await saveChapter(novelId, chapterId, values);
  if (!result.success) return { success: false, error: CHAPTER_MESSAGES[result.error] };
  revalidatePath("/", "layout");
  return result;
}

export async function deleteChapterAction(input: { novelId: string; chapterId: string }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = z.object({ novelId: z.uuid(), chapterId: z.uuid() }).safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  const result = await deleteChapter(parsed.data.novelId, parsed.data.chapterId);
  if (!result.success) {
    if (result.error === "HAS_UNLOCKS") return { success: false, error: "Bab ini sudah dibuka pembaca, jadi tidak bisa dihapus." };
    if (result.error === "NOT_FOUND") return { success: false, error: "Bab ini sudah tidak ada." };
    return { success: false, error: "Bab gagal dihapus. Coba lagi." };
  }
  revalidatePath("/", "layout");
  return { success: true };
}

