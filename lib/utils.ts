export { cn } from "cn"

const numberFormat = new Intl.NumberFormat("id-ID")

// Koin selalu integer; tampilan memakai pemisah ribuan Indonesia, mis. 1500 → "1.500 koin"
export function formatCoins(coins: number): string {
  return `${numberFormat.format(coins)} koin`
}

export function formatNumber(value: number): string {
  return numberFormat.format(value)
}

// Rupiah tanpa desimal, mis. 2980 → "Rp2.980"
export function formatRupiah(value: number): string {
  return `Rp${numberFormat.format(value)}`
}

// Rentang perkiraan rupiah, mis. "≈ Rp2.980–Rp3.750" (satu angka bila sama)
export function formatRupiahRange(range: { min: number; max: number }): string {
  return range.min === range.max
    ? `≈ ${formatRupiah(range.max)}`
    : `≈ ${formatRupiah(range.min)}–${formatRupiah(range.max)}`
}

// Slug URL: huruf kecil a–z, angka, dipisah satu tanda hubung, mis. "Kontrak di Ujung Losari" → "kontrak-di-ujung-losari"
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

// Naskah bab = teks polos, paragraf dipisah baris kosong. Dipakai ruang baca & pratinjau editor dashboard.
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

// Jumlah kata = potongan teks dipisah spasi/baris baru. Sama dengan hitungan SQL di lib/data/chapters.ts.
export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}
