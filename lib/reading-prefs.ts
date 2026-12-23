import { z } from "zod";

// Preferensi tampilan ruang baca. Disimpan di cookie (bukan localStorage) agar server bisa langsung
// merender tema & ukuran yang dipilih — tanpa kilatan tema terang sebelum JavaScript berjalan.
// Hanya preferensi tampilan, bukan data pribadi.

export const READING_PREFS_COOKIE = "kr_reading";

export const READER_THEMES = ["light", "sepia", "dark"] as const;
export type ReaderTheme = (typeof READER_THEMES)[number];

export const READER_FONT_SIZES = [16, 18, 20, 22, 24] as const;
export type ReaderFontSize = (typeof READER_FONT_SIZES)[number];

export type ReadingPrefs = { theme: ReaderTheme; fontSize: ReaderFontSize };

export const DEFAULT_READING_PREFS: ReadingPrefs = { theme: "light", fontSize: 18 };

const prefsSchema = z.object({
  theme: z.enum(READER_THEMES),
  fontSize: z.coerce.number().pipe(z.union(READER_FONT_SIZES.map((size) => z.literal(size)))),
});

// Format cookie: "<tema>.<ukuran>", mis. "dark.20". Nilai rusak → default.
export function parseReadingPrefs(value: string | undefined): ReadingPrefs {
  const [theme, fontSize] = (value ?? "").split(".");
  const parsed = prefsSchema.safeParse({ theme, fontSize });
  return parsed.success ? parsed.data : DEFAULT_READING_PREFS;
}

export function serializeReadingPrefs(prefs: ReadingPrefs): string {
  return `${prefs.theme}.${prefs.fontSize}`;
}
