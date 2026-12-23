import "server-only";

import { sql } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { settings } from "@/db/schema";
import { appSettingsSchema, type AppSettings } from "@/lib/settings";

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

