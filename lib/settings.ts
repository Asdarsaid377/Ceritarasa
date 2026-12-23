import { z } from "zod";

// Bentuk pengaturan aplikasi yang dikelola dari dashboard (menu Pengaturan).
// Nilainya hanya ada di database (di-seed oleh db/seed.ts) — tidak ada nilai default di kode.
// Batas yang sama dipakai form Pengaturan (maxLength) dan validasi server.
export const SETTINGS_LIMITS = {
  appName: 60,
  tagline: 160,
  gateText: 1000,
  disclaimer: 1000,
  dailyBonus: 1000,
  bundleDiscount: 90,
} as const;

export const appSettingsSchema = z.object({
  app_name: z.string().min(1).max(SETTINGS_LIMITS.appName),
  tagline: z.string().max(SETTINGS_LIMITS.tagline),
  age_gate_enabled: z.boolean(),
  age_gate_text: z.string().min(1).max(SETTINGS_LIMITS.gateText),
  chapter_disclaimer: z.string().max(SETTINGS_LIMITS.disclaimer),
  daily_bonus_coins: z.number().int().min(0).max(SETTINGS_LIMITS.dailyBonus),
  bundle_discount_percent: z.number().int().min(0).max(SETTINGS_LIMITS.bundleDiscount),
});

export type AppSettings = z.infer<typeof appSettingsSchema>;
export type AppSettingKey = keyof AppSettings;
