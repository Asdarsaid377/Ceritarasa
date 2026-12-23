import { z } from "zod";

// Bentuk pengaturan aplikasi yang dikelola dari dashboard (menu Pengaturan).
// Nilainya hanya ada di database (di-seed oleh db/seed.ts) — tidak ada nilai default di kode.
export const appSettingsSchema = z.object({
  app_name: z.string().min(1).max(60),
  tagline: z.string().max(160),
  age_gate_enabled: z.boolean(),
  age_gate_text: z.string().min(1).max(1000),
  chapter_disclaimer: z.string().max(1000),
  daily_bonus_coins: z.number().int().min(0).max(1000),
  bundle_discount_percent: z.number().int().min(0).max(90),
});

export type AppSettings = z.infer<typeof appSettingsSchema>;
export type AppSettingKey = keyof AppSettings;
