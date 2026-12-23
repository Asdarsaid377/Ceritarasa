import "server-only";

import { inArray, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";

import { db } from "@/db";
import { settings } from "@/db/schema";
import { appSettingsSchema, type AppSettings } from "@/lib/settings";

// Tag cache untuk nilai pengaturan yang di-cache (judul tab, manifest PWA). Disegarkan saat Pengaturan disimpan.
export const SETTINGS_CACHE_TAG = "settings";

export type AppIdentity = { appName: string; tagline: string };

// Nama & slogan untuk <title> dan manifest PWA. Di-cache (bukan per request) karena dipakai metadata seluruh
// halaman; saveSettingsAction memanggil updateTag(SETTINGS_CACHE_TAG). Perubahan di luar dashboard (seed, SQL)
// terlihat paling lambat ±1 menit (profil "minutes"). Gagal baca → null, di-cache beberapa detik saja.
export async function getAppIdentity(): Promise<AppIdentity | null> {
  "use cache";
  cacheTag(SETTINGS_CACHE_TAG);
  try {
    const rows = await db
      .select({ key: settings.key, value: settings.value })
      .from(settings)
      .where(inArray(settings.key, ["app_name", "tagline"]));
    const parsed = appSettingsSchema.pick({ app_name: true, tagline: true }).safeParse(Object.fromEntries(rows.map((row) => [row.key, row.value])));
    if (!parsed.success) {
      cacheLife("seconds");
      return null;
    }
    cacheLife("minutes");
    return { appName: parsed.data.app_name, tagline: parsed.data.tagline };
  } catch (error) {
    console.error("[data/settings.getAppIdentity]", error);
    cacheLife("seconds");
    return null;
  }
}

type SettingsResult = { success: true; data: AppSettings } | { success: false; error: string };

// Seluruh pengaturan aplikasi (menu Pengaturan di dashboard), divalidasi zod.
// Dibaca per request (connection()) — pemanggil wajib di dalam <Suspense>. Caching menyusul bila dibutuhkan (feature 20).
export async function getAppSettings(): Promise<SettingsResult> {
  await connection();
  try {
    const rows = await db.select({ key: settings.key, value: settings.value }).from(settings);
    const parsed = appSettingsSchema.safeParse(Object.fromEntries(rows.map((row) => [row.key, row.value])));
    if (!parsed.success) {
      console.error("[data/settings.getAppSettings] settings tidak valid", parsed.error.issues);
      return { success: false, error: "Pengaturan aplikasi tidak valid" };
    }
    return { success: true, data: parsed.data };
  } catch (error) {
    console.error("[data/settings.getAppSettings]", error);
    return { success: false, error: "Pengaturan aplikasi gagal dimuat" };
  }
}

// Simpan seluruh pengaturan dari dashboard (feature 20) dalam satu transaksi. Pemanggil wajib sudah lolos
// requireAdmin() dan memvalidasi nilai dengan appSettingsSchema.
export async function saveAppSettings(values: AppSettings): Promise<boolean> {
  try {
    await db.transaction(async (tx) => {
      for (const [key, value] of Object.entries(values)) {
        await tx
          .insert(settings)
          .values({ key, value })
          .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: sql`now()` } });
      }
    });
    return true;
  } catch (error) {
    console.error("[data/settings.saveAppSettings]", error);
    return false;
  }
}

