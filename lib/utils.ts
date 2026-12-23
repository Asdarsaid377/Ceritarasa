export { cn } from "cn"

const numberFormat = new Intl.NumberFormat("id-ID")

// Koin selalu integer; tampilan memakai pemisah ribuan Indonesia, mis. 1500 → "1.500 koin"
export function formatCoins(coins: number): string {
  return `${numberFormat.format(coins)} koin`
}
