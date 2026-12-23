"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { coinPackages } from "@/db/schema";
import { PACKAGE_COINS_MAX, PACKAGE_LABEL_MAX, PACKAGE_PRICE_MAX, savePackage, setPackageActive } from "@/lib/data/coins";
import { moveItem } from "@/lib/data/ordering";
import { requireAdmin } from "@/lib/session";

// Kelola paket koin (feature 17). Semua action wajib requireAdmin(); Dompet & rentang rupiah langsung mengikuti.

type ActionResult = { success: true } | { success: false; error: string };

const FAILED = "Paket gagal disimpan. Coba lagi.";

function done(ok: boolean, error = FAILED): ActionResult {
  if (!ok) return { success: false, error };
  revalidatePath("/", "layout");
  return { success: true };
}

const packageSchema = z.object({
  id: z.uuid().nullable(),
  coins: z.number("Isi jumlah koin.").int("Jumlah koin harus bilangan bulat.").min(1, "Jumlah koin paling sedikit 1.").max(PACKAGE_COINS_MAX, `Jumlah koin paling banyak ${PACKAGE_COINS_MAX}.`),
  bonus: z.number("Isi bonus koin.").int("Bonus harus bilangan bulat.").min(0, "Bonus tidak boleh negatif.").max(PACKAGE_COINS_MAX, `Bonus paling banyak ${PACKAGE_COINS_MAX}.`),
  priceIdr: z.number("Isi harga.").int("Harga harus bilangan bulat.").min(1, "Isi harga paket.").max(PACKAGE_PRICE_MAX, "Harga terlalu besar."),
  label: z
    .string()
    .trim()
    .max(PACKAGE_LABEL_MAX, `Label paling banyak ${PACKAGE_LABEL_MAX} karakter.`)
    .transform((value) => value || null),
  active: z.boolean(),
});

export async function savePackageAction(input: z.input<typeof packageSchema>): Promise<ActionResult> {
  await requireAdmin();
  const parsed = packageSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Isian tidak valid." };
  const { id, ...values } = parsed.data;
  const result = await savePackage(id, values);
  if (!result.success && result.error === "NOT_FOUND") return done(false, "Paket ini sudah tidak ada. Muat ulang halaman.");
  return done(result.success);
}

export async function setPackageActiveAction(input: { id: string; active: boolean }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = z.object({ id: z.uuid(), active: z.boolean() }).safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  return done(await setPackageActive(parsed.data.id, parsed.data.active), "Status paket gagal diubah. Coba lagi.");
}

export async function movePackageAction(input: { id: string; direction: "up" | "down" }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = z.object({ id: z.uuid(), direction: z.enum(["up", "down"]) }).safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  return done((await moveItem(coinPackages, parsed.data.id, parsed.data.direction)).success, "Urutan gagal diubah. Coba lagi.");
}
