import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

// Penyimpanan file upload di disk lokal (UPLOAD_DIR). Database hanya menyimpan path relatif, mis. covers/<uuid>.webp.
// Nanti bisa diganti S3-compatible tanpa mengubah pemanggil.
// turbopackIgnore: UPLOAD_DIR ditentukan saat runtime (volume), bukan bagian kode yang perlu di-trace saat build.

export const COVER_MAX_BYTES = 2 * 1024 * 1024;

const COVER_TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
} as const;

type CoverExt = keyof typeof COVER_TYPES;

function isCoverExt(value: string): value is CoverExt {
  return Object.hasOwn(COVER_TYPES, value);
}

function uploadRoot(): string {
  const dir = process.env.UPLOAD_DIR;
  if (!dir) throw new Error("UPLOAD_DIR belum diisi di .env.local");
  return path.resolve(dir);
}

// Tipe file dari isi (magic bytes), bukan dari nama atau MIME kiriman browser.
function sniffImage(bytes: Uint8Array): CoverExt | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (
    bytes.length >= 8 &&
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value)
  ) {
    return "png";
  }
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

export type CoverError = "COVER_TOO_LARGE" | "COVER_INVALID_TYPE" | "COVER_SAVE_FAILED";

export async function saveCover(file: File): Promise<{ success: true; path: string } | { success: false; error: CoverError }> {
  if (file.size > COVER_MAX_BYTES) return { success: false, error: "COVER_TOO_LARGE" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniffImage(bytes);
  if (!ext) return { success: false, error: "COVER_INVALID_TYPE" };
  const relative = `covers/${randomUUID()}.${ext}`;
  try {
    const target = path.join(uploadRoot(), relative);
    await mkdir(/*turbopackIgnore: true*/ path.dirname(target), { recursive: true });
    await writeFile(/*turbopackIgnore: true*/ target, bytes);
    return { success: true, path: relative };
  } catch (error) {
    console.error("[storage.saveCover]", error);
    return { success: false, error: "COVER_SAVE_FAILED" };
  }
}

// Ubah path relatif menjadi path absolut di dalam UPLOAD_DIR, atau null bila mencoba keluar (path traversal).
function resolveInside(relative: string): string | null {
  const segments = relative.split("/");
  if (segments.some((segment) => segment === "" || segment === "." || segment === ".." || segment.includes("\\"))) {
    return null;
  }
  const root = uploadRoot();
  const absolute = path.resolve(root, ...segments);
  return absolute.startsWith(root + path.sep) ? absolute : null;
}

// Hapus file lama (mis. sampul yang diganti). Gagal hapus tidak menggagalkan proses utama.
export async function deleteUpload(relative: string | null): Promise<void> {
  if (!relative) return;
  const absolute = resolveInside(relative);
  if (!absolute) return;
  try {
    await rm(/*turbopackIgnore: true*/ absolute, { force: true });
  } catch (error) {
    console.error("[storage.deleteUpload]", error);
  }
}

export async function readUpload(
  segments: string[],
): Promise<{ found: true; bytes: Uint8Array; contentType: string } | { found: false }> {
  const absolute = resolveInside(segments.join("/"));
  if (!absolute) return { found: false };
  const ext = path.extname(absolute).slice(1).toLowerCase();
  if (!isCoverExt(ext)) return { found: false };
  try {
    const bytes = new Uint8Array(await readFile(/*turbopackIgnore: true*/ absolute));
    return { found: true, bytes, contentType: COVER_TYPES[ext] };
  } catch {
    return { found: false };
  }
}
