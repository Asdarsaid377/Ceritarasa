import { describe, expect, it } from "vitest";

import { bundlePrice, coinsToRupiah, remainingCost, roundForDisplay, rupiahPerCoinRange } from "@/lib/pricing";

// Paket awal dari PRD (project-overview → Angka awal)
const PRD_PACKAGES = [
  { coins: 100, bonus: 0, priceIdr: 15000 },
  { coins: 300, bonus: 0, priceIdr: 42000 },
  { coins: 700, bonus: 0, priceIdr: 89000 },
  { coins: 1500, bonus: 0, priceIdr: 179000 },
];

const chapters = (free: number, paid: number, price = 25, unlockedPaid = 0) => [
  ...Array.from({ length: free }, () => ({ price: 0, unlocked: false })),
  ...Array.from({ length: paid }, (_, index) => ({ price, unlocked: index < unlockedPaid })),
];

describe("contoh PRD: novel 25 bab, 5 bab gratis", () => {
  const cost = remainingCost(chapters(5, 20));

  it("20 bab × 25 koin = 500 koin", () => {
    expect(cost).toEqual({ lockedCount: 20, coins: 500 });
  });

  it("bundel diskon 20% = 400 koin", () => {
    expect(bundlePrice(cost.coins, 20)).toBe(400);
  });

  it("400 koin dengan paket 700 koin ≈ Rp51.000", () => {
    const rate700 = rupiahPerCoinRange([PRD_PACKAGES[2]]);
    expect(rate700).not.toBeNull();
    expect(Math.round((400 * rate700!.min) / 1000) * 1000).toBe(51000);
  });
});

describe("rupiahPerCoinRange", () => {
  it("termurah dari paket 1.500, termahal dari paket 100", () => {
    const rate = rupiahPerCoinRange(PRD_PACKAGES);
    expect(rate!.min).toBeCloseTo(179000 / 1500);
    expect(rate!.max).toBe(150);
  });

  it("koin bonus menurunkan harga per koin", () => {
    expect(rupiahPerCoinRange([{ coins: 100, bonus: 25, priceIdr: 15000 }])).toEqual({ min: 120, max: 120 });
  });

  it("tanpa paket aktif → null", () => {
    expect(rupiahPerCoinRange([])).toBeNull();
  });
});

describe("coinsToRupiah (angka di desain Detail novel)", () => {
  const rate = rupiahPerCoinRange(PRD_PACKAGES)!;

  it.each([
    [25, 2980, 3750],
    [50, 5970, 7500],
    [40, 4770, 6000],
    [100, 11900, 15000],
    [80, 9550, 12000],
  ])("%i koin ≈ Rp%i–Rp%i", (coins, min, max) => {
    expect(coinsToRupiah(coins, rate)).toEqual({ min, max });
  });
});

describe("roundForDisplay", () => {
  it("3 angka penting, angka kecil tidak diubah", () => {
    expect(roundForDisplay(2983.33)).toBe(2980);
    expect(roundForDisplay(47733)).toBe(47700);
    expect(roundForDisplay(150)).toBe(150);
    expect(roundForDisplay(99.6)).toBe(100);
    expect(roundForDisplay(0)).toBe(0);
  });
});

describe("remainingCost", () => {
  it("bab yang sudah dibuka tidak dihitung", () => {
    expect(remainingCost(chapters(2, 4, 25, 2))).toEqual({ lockedCount: 2, coins: 50 });
  });

  it("semua gratis → 0", () => {
    expect(remainingCost(chapters(3, 0))).toEqual({ lockedCount: 0, coins: 0 });
  });

  it("harga per bab boleh berbeda", () => {
    expect(remainingCost([{ price: 10, unlocked: false }, { price: 30, unlocked: false }])).toEqual({
      lockedCount: 2,
      coins: 40,
    });
  });
});

describe("bundlePrice", () => {
  it("dibulatkan ke bawah", () => {
    expect(bundlePrice(75, 20)).toBe(60);
    expect(bundlePrice(25, 15)).toBe(21); // 21,25 → 21
  });

  it("diskon 0% = harga penuh", () => {
    expect(bundlePrice(100, 0)).toBe(100);
  });
});
