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
