// Perhitungan harga koin ↔ rupiah untuk tampilan pembaca. Fungsi murni (tanpa DB), diuji di pricing.test.ts.
// Pemotongan koin yang sesungguhnya terjadi di transaksi buka bab (feature 10), bukan di sini.

export type PricedPackage = {
  coins: number;
  bonus: number;
  priceIdr: number;
};

export type RupiahRange = { min: number; max: number };

export type PricedChapter = {
  price: number;
  unlocked: boolean;
};

// Rupiah per koin dari paket aktif: termurah s.d. termahal. Bonus ikut dihitung karena koin bonus
// juga diterima pembaca. Tanpa paket → null (rupiah tidak ditampilkan).
export function rupiahPerCoinRange(packages: PricedPackage[]): RupiahRange | null {
  const rates = packages
    .filter((pkg) => pkg.coins + pkg.bonus > 0 && pkg.priceIdr > 0)
    .map((pkg) => pkg.priceIdr / (pkg.coins + pkg.bonus));
  if (rates.length === 0) return null;
  return { min: Math.min(...rates), max: Math.max(...rates) };
}

// Pembulatan tampilan "≈": 3 angka penting (2.983 → 2.980, 11.933 → 11.900), sesuai desain
export function roundForDisplay(value: number): number {
  if (value <= 0) return 0;
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 2);
  return Math.round(value / magnitude) * magnitude;
}

// Perkiraan rupiah untuk sejumlah koin, dibulatkan untuk tampilan
export function coinsToRupiah(coins: number, rate: RupiahRange): RupiahRange {
  return { min: roundForDisplay(coins * rate.min), max: roundForDisplay(coins * rate.max) };
}

// Biaya sisa: bab berbayar yang belum dibuka pembaca
export function remainingCost(chapters: PricedChapter[]): { lockedCount: number; coins: number } {
  const locked = chapters.filter((chapter) => chapter.price > 0 && !chapter.unlocked);
  return { lockedCount: locked.length, coins: locked.reduce((sum, chapter) => sum + chapter.price, 0) };
}

// Harga bundel semua bab sisa: total × (1 − diskon%), dibulatkan ke bawah (aturan di database-standards.md)
export function bundlePrice(totalCoins: number, discountPercent: number): number {
  return Math.floor((totalCoins * (100 - discountPercent)) / 100);
}
