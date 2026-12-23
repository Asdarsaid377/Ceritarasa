"use server";

import { z } from "zod";

import { setNovelSaved } from "@/lib/data/library";
import { getReader } from "@/lib/session";

type ActionResult = { success: true; data: { saved: boolean } } | { success: false; error: string };

const inputSchema = z.object({ novelId: z.uuid(), saved: z.boolean() });

// Tombol Simpan di detail novel. Id pembaca selalu dari sesi, bukan dari input.
export async function setNovelSavedAction(input: { novelId: string; saved: boolean }): Promise<ActionResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };

  const reader = await getReader();
  if (!reader) return { success: false, error: "Sesi belum ada. Muat ulang halaman, lalu coba lagi." };

  const result = await setNovelSaved(reader.id, parsed.data.novelId, parsed.data.saved);
  if (!result.success) {
    return {
      success: false,
      error: result.error === "NOVEL_NOT_FOUND" ? "Novel ini sudah tidak tersedia." : "Gagal menyimpan. Coba lagi.",
    };
  }
  return { success: true, data: result.data };
}
