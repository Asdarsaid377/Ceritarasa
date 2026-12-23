"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { ADJUSTMENT_MAX, ADJUSTMENT_REASON_MAX, adjustBalance } from "@/lib/data/coins";
import { confirmReaderAge } from "@/lib/data/readers";
import { getReader, requireAdmin } from "@/lib/session";

type ActionResult = { success: true } | { success: false; error: string };

// Dipanggil gerbang usia setelah sesi (anonim) ada. Id pembaca selalu dari sesi.
export async function confirmAgeAction(): Promise<ActionResult> {
  const reader = await getReader();
  if (!reader) {
    return { success: false, error: "Sesi belum ada. Muat ulang halaman, lalu coba lagi." };
  }
  const result = await confirmReaderAge(reader.id);
  if (!result.success) {
    return { success: false, error: "Konfirmasi gagal disimpan. Coba lagi sebentar lagi." };
  }
  return { success: true };
}

const adjustSchema = z.object({
  readerId: z.string().min(1).max(100),
  direction: z.enum(["add", "subtract"]),
  amount: z.number().int().min(1, "Isi jumlah koin.").max(ADJUSTMENT_MAX, `Paling banyak ${ADJUSTMENT_MAX} koin sekali koreksi.`),
  reason: z.string().trim().min(1, "Tulis alasan koreksi.").max(ADJUSTMENT_REASON_MAX, `Alasan paling banyak ${ADJUSTMENT_REASON_MAX} karakter.`),
  requestId: z.uuid(),
});

// Koreksi saldo dari dashboard (feature 18) — admin saja. Selalu baris ledger baru; pembaca melihat alasannya di riwayat.
export async function adjustBalanceAction(
  input: z.input<typeof adjustSchema>,
): Promise<{ success: true; data: { balance: number } } | { success: false; error: string }> {
  await requireAdmin();
  const parsed = adjustSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Isian tidak valid." };
  const { readerId, direction, amount, reason, requestId } = parsed.data;
  const result = await adjustBalance(readerId, direction === "add" ? amount : -amount, reason, requestId);
  if (!result.success) {
    if (result.error === "NEGATIVE_BALANCE") return { success: false, error: "Saldo tidak bisa kurang dari 0. Kurangi jumlahnya, ya." };
    if (result.error === "NOT_FOUND") return { success: false, error: "Pembaca ini sudah tidak ada. Muat ulang halaman." };
    return { success: false, error: "Koreksi gagal disimpan. Coba lagi." };
  }
  revalidatePath("/", "layout");
  return result;
}

