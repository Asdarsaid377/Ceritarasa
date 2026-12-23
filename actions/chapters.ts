"use server";

import { z } from "zod";

import { recordReadingEvent, saveReadingProgress } from "@/lib/data/chapters";
import { getReader } from "@/lib/session";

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
