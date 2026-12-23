"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { COMMENT_BODY_MAX, COMMENT_NAME_MAX, createComment, deleteComment, setCommentState } from "@/lib/data/comments";
import { getReader, requireAdmin } from "@/lib/session";

type ActionResult = { success: true } | { success: false; error: string };

const commentSchema = z.object({
  novelId: z.uuid(),
  authorName: z.string().trim().min(1, "Isi nama yang ditampilkan.").max(COMMENT_NAME_MAX, `Nama paling banyak ${COMMENT_NAME_MAX} karakter.`),
  body: z.string().trim().min(1, "Tulis komentarmu dulu.").max(COMMENT_BODY_MAX, `Komentar paling banyak ${COMMENT_BODY_MAX} karakter.`),
});

// Kirim komentar. Penulis = pembaca dari sesi (bukan dari input); status selalu menunggu persetujuan.
export async function createCommentAction(input: { novelId: string; authorName: string; body: string }): Promise<ActionResult> {
  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Permintaan tidak valid." };
  const reader = await getReader();
  if (!reader) return { success: false, error: "Sesi belum ada. Muat ulang halaman, lalu coba lagi." };
  const result = await createComment(reader.id, parsed.data.novelId, parsed.data.authorName, parsed.data.body);
  if (result.success) return { success: true };
  if (result.error === "NOVEL_NOT_FOUND") return { success: false, error: "Novel ini sudah tidak tersedia." };
  return { success: false, error: "Komentar gagal dikirim. Coba lagi." };
}

// ─── Moderasi dashboard (feature 19) — admin saja; detail novel pembaca langsung mengikuti ─────────────

const moderateSchema = z.object({ id: z.uuid(), action: z.enum(["approve", "hide", "delete"]) });

export async function moderateCommentAction(input: { id: string; action: "approve" | "hide" | "delete" }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = moderateSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  const { id, action } = parsed.data;
  const ok = action === "delete" ? await deleteComment(id) : await setCommentState(id, action === "approve" ? "approved" : "hidden");
  if (!ok) {
    return { success: false, error: action === "delete" ? "Komentar gagal dihapus. Coba lagi." : "Komentar ini sudah tidak ada atau gagal diubah. Muat ulang halaman." };
  }
  revalidatePath("/", "layout");
  return { success: true };
}

