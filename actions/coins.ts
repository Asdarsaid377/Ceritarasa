"use server";

import { z } from "zod";

import { claimDailyBonus, purchasePackageSimulated, unlockChapters, type UnlockOutcome, type UnlockRequest } from "@/lib/data/coins";
import { getAppSettings } from "@/lib/data/settings";
import { getReader } from "@/lib/session";

type ActionResult = { success: true; data: { coins: number } } | { success: false; error: string };

const NO_SESSION = "Sesi belum ada. Muat ulang halaman, lalu coba lagi.";

// Bonus harian. Jumlah koin dari Pengaturan, tanggal dari server — tidak ada yang dari input client.
export async function claimDailyBonusAction(): Promise<ActionResult> {
  const reader = await getReader();
  if (!reader) return { success: false, error: NO_SESSION };
  const settings = await getAppSettings();
  if (!settings.success) return { success: false, error: "Bonus gagal diambil. Coba lagi." };
  const result = await claimDailyBonus(reader.id, settings.data.daily_bonus_coins);
  if (result.success) return result;
  if (result.error === "ALREADY_CLAIMED") return { success: false, error: "Bonus hari ini sudah diambil." };
  if (result.error === "BONUS_DISABLED") return { success: false, error: "Bonus harian sedang tidak tersedia." };
  return { success: false, error: "Bonus gagal diambil. Coba lagi." };
}

const purchaseSchema = z.object({ packageId: z.uuid() });

// Isi koin — simulasi selama prototipe. Harga & jumlah koin dibaca ulang dari database.
export async function purchasePackageAction(input: { packageId: string }): Promise<ActionResult> {
  const parsed = purchaseSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  const reader = await getReader();
  if (!reader) return { success: false, error: NO_SESSION };
  const result = await purchasePackageSimulated(reader.id, parsed.data.packageId);
  if (result.success) return result;
  if (result.error === "PACKAGE_NOT_FOUND") return { success: false, error: "Paket ini sudah tidak tersedia." };
  return { success: false, error: "Pembelian gagal. Coba lagi." };
}

type UnlockActionResult = { success: true; data: UnlockOutcome } | { success: false; error: string; code?: string };

const expectedCoins = z.number().int().min(0).max(1_000_000);
const unlockChapterSchema = z.object({ chapterId: z.uuid(), expectedCoins });
const unlockBundleSchema = z.object({ novelId: z.uuid(), expectedCoins });

const UNLOCK_MESSAGES: Record<string, string> = {
  NO_READER: NO_SESSION,
  NOT_FOUND: "Bab ini sudah tidak tersedia.",
  BUNDLE_UNAVAILABLE: "Bundel sedang tidak tersedia. Muat ulang halaman.",
  PRICE_CHANGED: "Harga sudah berubah. Muat ulang halaman, lalu coba lagi.",
  INSUFFICIENT_BALANCE: "Saldo kamu tidak cukup.",
};

async function runUnlock(request: UnlockRequest, coins: number): Promise<UnlockActionResult> {
  const reader = await getReader();
  if (!reader) return { success: false, error: NO_SESSION, code: "NO_READER" };
  // Diskon bundel dari Pengaturan, dibaca ulang di server — bukan dari client
  const settings = await getAppSettings();
  if (!settings.success) return { success: false, error: "Bab gagal dibuka. Coba lagi." };
  const result = await unlockChapters(reader.id, request, coins, settings.data.bundle_discount_percent);
  if (result.success) return result;
  return { success: false, error: UNLOCK_MESSAGES[result.error] ?? "Bab gagal dibuka. Coba lagi.", code: result.error };
}

// Buka satu bab. `expectedCoins` = harga yang dikonfirmasi pembaca; server tetap memakai harga database.
export async function unlockChapterAction(input: { chapterId: string; expectedCoins: number }): Promise<UnlockActionResult> {
  const parsed = unlockChapterSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  return runUnlock({ kind: "chapter", chapterId: parsed.data.chapterId }, parsed.data.expectedCoins);
}

// Buka semua bab sisa satu novel dengan harga bundel.
export async function unlockBundleAction(input: { novelId: string; expectedCoins: number }): Promise<UnlockActionResult> {
  const parsed = unlockBundleSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  return runUnlock({ kind: "bundle", novelId: parsed.data.novelId }, parsed.data.expectedCoins);
}
