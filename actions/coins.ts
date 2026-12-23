"use server";

import { z } from "zod";

import { claimDailyBonus, purchasePackageSimulated } from "@/lib/data/coins";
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
