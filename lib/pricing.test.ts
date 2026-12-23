import { describe, expect, it } from "vitest";

import {
  bundleOffer,
  bundlePrice,
  coinsToRupiah,
  remainingCost,
  roundForDisplay,
  rupiahPerCoinRange,
  splitBundlePrice,
} from "@/lib/pricing";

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

describe("bundleOffer", () => {
  it("contoh desain: 4 bab × 25, diskon 20% → 80", () => {
    expect(bundleOffer(4, 100, 20)).toBe(80);
  });

  it("satu bab sisa atau diskon 0 → tidak ada bundel", () => {
    expect(bundleOffer(1, 25, 20)).toBeNull();
    expect(bundleOffer(4, 100, 0)).toBeNull();
  });
});

describe("splitBundlePrice", () => {
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

  it("harga sama, habis dibagi", () => {
    expect(splitBundlePrice([25, 25, 25, 25], 80)).toEqual([20, 20, 20, 20]);
  });

  it("sisa pembulatan ke bab terakhir", () => {
    // 3 × 25 = 75, diskon 15% → 63: tepat 21 tiap bab
    expect(splitBundlePrice([25, 25, 25], 63)).toEqual([21, 21, 21]);
    // 25 + 30 + 40 = 95, diskon 20% → 76: floor(20) 20, floor(24) 24, sisa 32
    expect(splitBundlePrice([25, 30, 40], 76)).toEqual([20, 24, 32]);
    // 3 × 7 = 21, diskon 15% → 17: floor(5,67) = 5, 5, sisa 7
    expect(splitBundlePrice([7, 7, 7], 17)).toEqual([5, 5, 7]);
  });

  it("jumlah selalu sama dengan harga bundel dan tidak ada yang negatif", () => {
    for (const prices of [[1, 1, 1], [3, 50, 7, 12], [99, 1], [25, 25, 25, 25, 25, 25, 25]]) {
      for (const discount of [5, 15, 33, 90]) {
        const total = bundlePrice(sum(prices), discount);
        const shares = splitBundlePrice(prices, total);
        expect(sum(shares)).toBe(total);
        expect(shares.every((share) => share >= 0)).toBe(true);
      }
    }
  });
});
