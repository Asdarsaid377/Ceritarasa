import "server-only";

import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { coinLedger, coinPackages } from "@/db/schema";
import { rupiahPerCoinRange, type RupiahRange } from "@/lib/pricing";

type BalanceResult = { success: true; data: number } | { success: false; error: string };

// Saldo = jumlah seluruh baris coin_ledger milik pembaca. Tidak ada kolom saldo.
// readerId wajib berasal dari sesi (lib/session.ts), tidak pernah dari input client.
export async function getBalance(readerId: string): Promise<BalanceResult> {
  try {
    const [row] = await db
      .select({ total: sql<number>`coalesce(sum(${coinLedger.coins}), 0)::int` })
      .from(coinLedger)
      .where(eq(coinLedger.readerId, readerId));
    return { success: true, data: row?.total ?? 0 };
  } catch (error) {
    console.error("[data/coins.getBalance]", error);
    return { success: false, error: "Saldo gagal dimuat" };
  }
}

// Rupiah per koin dari paket aktif (untuk tampilan "≈ Rp…"). null = tidak ada paket aktif.
// Gagal dimuat → null juga: rupiah hanya pelengkap, halaman tetap tampil dengan harga koin.
export async function getRupiahRate(): Promise<RupiahRange | null> {
  try {
    const packages = await db
      .select({ coins: coinPackages.coins, bonus: coinPackages.bonus, priceIdr: coinPackages.priceIdr })
      .from(coinPackages)
      .where(eq(coinPackages.active, true));
    return rupiahPerCoinRange(packages);
  } catch (error) {
    console.error("[data/coins.getRupiahRate]", error);
    return null;
  }
}
