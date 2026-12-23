"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  NOVEL_SLUG_MAX,
  NOVEL_SYNOPSIS_MAX,
  NOVEL_TAG_MAX,
  NOVEL_TAGS_MAX,
  NOVEL_TITLE_MAX,
  createNovel,
  deleteNovel,
  setNovelVisibility,
  updateNovel,
  type NovelWriteError,
} from "@/lib/data/novels";
import { requireAdmin } from "@/lib/session";
import { COVER_MAX_BYTES, deleteUpload, saveCover, type CoverError } from "@/lib/storage";
import { SLUG_PATTERN } from "@/lib/utils";

type ActionResult = { success: true } | { success: false; error: string };

const novelSchema = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(1, "Isi judul novel.").max(NOVEL_TITLE_MAX, `Judul paling banyak ${NOVEL_TITLE_MAX} karakter.`),
  slug: z
    .string()
    .trim()
    .min(1, "Isi slug.")
    .max(NOVEL_SLUG_MAX, `Slug paling banyak ${NOVEL_SLUG_MAX} karakter.`)
    .regex(SLUG_PATTERN, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  synopsis: z.string().trim().max(NOVEL_SYNOPSIS_MAX, `Sinopsis paling banyak ${NOVEL_SYNOPSIS_MAX} karakter.`),
  genreId: z.union([z.uuid(), z.literal("")]).transform((value) => value || null),
  tags: z
    .array(z.string().trim().min(1).max(NOVEL_TAG_MAX, `Tag paling banyak ${NOVEL_TAG_MAX} karakter.`))
    .max(NOVEL_TAGS_MAX, `Paling banyak ${NOVEL_TAGS_MAX} tag.`)
    .transform((tags) => [...new Set(tags)]),
  ageRating: z.enum(["general", "adult"]),
  status: z.enum(["ongoing", "completed", "coming_soon"]),
  visible: z.boolean(),
});

const WRITE_MESSAGES: Record<NovelWriteError, string> = {
  SLUG_TAKEN: "Slug ini sudah dipakai novel lain. Ganti slug-nya.",
  GENRE_NOT_FOUND: "Genre yang dipilih sudah tidak ada. Pilih genre lain.",
  NOT_FOUND: "Novel ini sudah tidak ada. Muat ulang halaman.",
  UNKNOWN: "Novel gagal disimpan. Coba lagi.",
};

const COVER_MESSAGES: Record<CoverError, string> = {
  COVER_TOO_LARGE: `Sampul paling besar ${COVER_MAX_BYTES / 1024 / 1024} MB.`,
  COVER_INVALID_TYPE: "Sampul harus gambar JPG, PNG, atau WebP.",
  COVER_SAVE_FAILED: "Sampul gagal diunggah. Coba lagi.",
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

// Tambah atau ubah novel (form dengan file sampul opsional). Lihat DashNovelForm.
export async function saveNovelAction(formData: FormData): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = novelSchema.safeParse({
    id: text(formData, "id") || undefined,
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    synopsis: text(formData, "synopsis"),
    genreId: text(formData, "genreId"),
    tags: formData.getAll("tag").filter((value) => typeof value === "string"),
    ageRating: text(formData, "ageRating"),
    status: text(formData, "status"),
    visible: text(formData, "visible") === "true",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Isian tidak valid." };
  const { id, ...input } = parsed.data;

  const cover = formData.get("cover");
  let coverPath: string | undefined;
  if (cover instanceof File && cover.size > 0) {
    const saved = await saveCover(cover);
    if (!saved.success) return { success: false, error: COVER_MESSAGES[saved.error] };
    coverPath = saved.path;
  }

  if (id) {
    const result = await updateNovel(id, input, coverPath);
    if (!result.success) {
      await deleteUpload(coverPath ?? null);
      return { success: false, error: WRITE_MESSAGES[result.error] };
    }
    await deleteUpload(result.previousCover);
  } else {
    const result = await createNovel(input, coverPath ?? null, admin.id);
    if (!result.success) {
      await deleteUpload(coverPath ?? null);
      return { success: false, error: WRITE_MESSAGES[result.error] };
    }
  }
  revalidatePath("/", "layout");
  return { success: true };
}

const visibilitySchema = z.object({ id: z.uuid(), visible: z.boolean() });

export async function setNovelVisibilityAction(input: { id: string; visible: boolean }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = visibilitySchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  const ok = await setNovelVisibility(parsed.data.id, parsed.data.visible);
  if (!ok) return { success: false, error: "Status tampil gagal diubah. Coba lagi." };
  revalidatePath("/", "layout");
  return { success: true };
}

type DeleteResult = ActionResult | { success: false; error: string; code: "HAS_UNLOCKS" };

// Hapus novel. Ditolak bila sudah ada bab yang dibuka pembaca → dashboard menawarkan "Sembunyikan novel".
export async function deleteNovelAction(input: { id: string }): Promise<DeleteResult> {
  await requireAdmin();
  const parsed = z.object({ id: z.uuid() }).safeParse(input);
  if (!parsed.success) return { success: false, error: "Permintaan tidak valid." };
  const result = await deleteNovel(parsed.data.id);
  if (!result.success) {
    if (result.error === "HAS_UNLOCKS") {
      return { success: false, code: "HAS_UNLOCKS", error: "Novel ini sudah dibeli pembaca." };
    }
    if (result.error === "NOT_FOUND") return { success: false, error: "Novel ini sudah tidak ada. Muat ulang halaman." };
    return { success: false, error: "Novel gagal dihapus. Coba lagi." };
  }
  await deleteUpload(result.coverPath);
  revalidatePath("/", "layout");
  return { success: true };
}
