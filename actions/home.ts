"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { banners, shelves } from "@/db/schema";
import {
  BANNER_TEXT_MAX,
  SHELF_NOVELS_MAX,
  SHELF_TITLE_MAX,
  saveBanner,
  saveShelf,
  setVisibility,
  type HomeWriteError,
} from "@/lib/data/home";
import { moveItem } from "@/lib/data/ordering";
import { requireAdmin } from "@/lib/session";

// Kelola isi Beranda (banner & rak). Semua action wajib requireAdmin(); Beranda langsung diperbarui.

type ActionResult = { success: true } | { success: false; error: string };

const MESSAGES: Record<HomeWriteError, string> = {
  NOT_FOUND: "Data ini sudah tidak ada. Muat ulang halaman.",
  NOVEL_NOT_FOUND: "Novel yang dipilih sudah tidak ada. Pilih novel lain.",
  UNKNOWN: "Perubahan gagal disimpan. Coba lagi.",
};

function done(result: { success: true } | { success: false; error: HomeWriteError }): ActionResult {
  if (!result.success) return { success: false, error: MESSAGES[result.error] };
  revalidatePath("/", "layout");
  return { success: true };
}

const bannerSchema = z.object({
  id: z.uuid().nullable(),
  novelId: z.uuid("Pilih novel yang diangkat."),
  title: z.string().trim().min(1, "Isi judul banner.").max(BANNER_TEXT_MAX, `Judul paling banyak ${BANNER_TEXT_MAX} karakter.`),
  ctaText: z.string().trim().max(BANNER_TEXT_MAX, `Kalimat ajakan paling banyak ${BANNER_TEXT_MAX} karakter.`),
  visible: z.boolean(),
});

export async function saveBannerAction(input: z.input<typeof bannerSchema>): Promise<ActionResult> {
  await requireAdmin();
  const parsed = bannerSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Isian tidak valid." };
  const { id, ...values } = parsed.data;
  return done(await saveBanner(id, values));
}

const shelfSchema = z.object({
  id: z.uuid().nullable(),
  title: z.string().trim().min(1, "Isi judul rak.").max(SHELF_TITLE_MAX, `Judul rak paling banyak ${SHELF_TITLE_MAX} karakter.`),
  novelIds: z
    .array(z.uuid())
    .max(SHELF_NOVELS_MAX, `Satu rak paling banyak ${SHELF_NOVELS_MAX} novel.`)
    .refine((ids) => new Set(ids).size === ids.length, "Novel yang sama tidak boleh dua kali di satu rak."),
  visible: z.boolean(),
});

export async function saveShelfAction(input: z.input<typeof shelfSchema>): Promise<ActionResult> {
  await requireAdmin();
  const parsed = shelfSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Isian tidak valid." };
  const { id, ...values } = parsed.data;
  return done(await saveShelf(id, values));
}

const targetSchema = z.object({ kind: z.enum(["banner", "shelf"]), id: z.uuid() });
const tableOf = (kind: "banner" | "shelf") => (kind === "banner" ? banners : shelves);

export async function setHomeItemVisibilityAction(input: { kind: "banner" | "shelf"; id: string; visible: boolean }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = targetSchema.extend({ visible: z.boolean() }).safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  return done(await setVisibility(tableOf(parsed.data.kind), parsed.data.id, parsed.data.visible));
}

export async function moveHomeItemAction(input: { kind: "banner" | "shelf"; id: string; direction: "up" | "down" }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = targetSchema.extend({ direction: z.enum(["up", "down"]) }).safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  return done(await moveItem(tableOf(parsed.data.kind), parsed.data.id, parsed.data.direction));
}
