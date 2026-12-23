"use server";

import { revalidatePath, updateTag } from "next/cache";

import { SETTINGS_CACHE_TAG, saveAppSettings } from "@/lib/data/settings";
import { requireAdmin } from "@/lib/session";
import { SETTINGS_LIMITS, appSettingsSchema, type AppSettings } from "@/lib/settings";

type ActionResult = { success: true } | { success: false; error: string };

const MESSAGES: Partial<Record<string, string>> = {
  app_name: `Isi nama aplikasi (paling banyak ${SETTINGS_LIMITS.appName} karakter).`,
  tagline: `Slogan paling banyak ${SETTINGS_LIMITS.tagline} karakter.`,
  age_gate_text: `Isi teks gerbang usia (paling banyak ${SETTINGS_LIMITS.gateText} karakter).`,
  chapter_disclaimer: `Disclaimer paling banyak ${SETTINGS_LIMITS.disclaimer} karakter.`,
  daily_bonus_coins: `Bonus harian 0–${SETTINGS_LIMITS.dailyBonus} koin.`,
  bundle_discount_percent: `Diskon bundel 0–${SETTINGS_LIMITS.bundleDiscount}%.`,
};

// Simpan Pengaturan (feature 20) — admin saja. Seluruh aplikasi pembaca langsung memakai nilai baru.
export async function saveSettingsAction(input: AppSettings): Promise<ActionResult> {
  await requireAdmin();
  const parsed = appSettingsSchema.safeParse({
    ...input,
    app_name: typeof input.app_name === "string" ? input.app_name.trim() : input.app_name,
    tagline: typeof input.tagline === "string" ? input.tagline.trim() : input.tagline,
    age_gate_text: typeof input.age_gate_text === "string" ? input.age_gate_text.trim() : input.age_gate_text,
    chapter_disclaimer: typeof input.chapter_disclaimer === "string" ? input.chapter_disclaimer.trim() : input.chapter_disclaimer,
  });
  if (!parsed.success) {
    const key = parsed.error.issues[0]?.path[0];
    return { success: false, error: (typeof key === "string" ? MESSAGES[key] : undefined) ?? "Isian tidak valid." };
  }
  if (!(await saveAppSettings(parsed.data))) return { success: false, error: "Pengaturan gagal disimpan. Coba lagi." };
  updateTag(SETTINGS_CACHE_TAG);
  revalidatePath("/", "layout");
  return { success: true };
}
