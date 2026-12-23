import "server-only";

import { and, asc, count, desc, eq, gt, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { chapters, coinLedger, coinPackages, novels } from "@/db/schema";
import { jakartaDateKey } from "@/lib/dates";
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

export type CoinPackage = {
  id: string;
  coins: number;
  bonus: number;
  priceIdr: number;
  label: string | null;
};

export type LedgerEntry = {
  id: string;
  type: (typeof coinLedger.$inferSelect)["type"];
  coins: number;
  amountIdr: number | null;
  ref: string | null;
  note: string | null;
  createdAt: Date;
  // Untuk unlock satu bab: bab & novelnya (ref = id bab)
  chapterNo: number | null;
  novelTitle: string | null;
};

export type Wallet = {
  balance: number;
  packages: CoinPackage[];
  history: LedgerEntry[];
  bonusClaimedToday: boolean;
  // Harga bab berbayar yang paling umum — untuk "1 bab = 25 koin"; null bila belum ada bab berbayar
  typicalChapterPrice: number | null;
  rupiahRate: RupiahRange | null;
};

type WalletResult = { success: true; data: Wallet } | { success: false; error: string };

export async function getActivePackages(): Promise<CoinPackage[]> {
  return db
    .select({
      id: coinPackages.id,
      coins: coinPackages.coins,
      bonus: coinPackages.bonus,
      priceIdr: coinPackages.priceIdr,
      label: coinPackages.label,
    })
    .from(coinPackages)
    .where(eq(coinPackages.active, true))
    .orderBy(asc(coinPackages.sort), asc(coinPackages.coins));
}

// Halaman Dompet. readerId null (gerbang dimatikan, belum ada sesi) → saldo 0, riwayat kosong.
export async function getWallet(readerId: string | null): Promise<WalletResult> {
  await connection();
  try {
    const [packages, typicalRows, balanceResult, history, bonusRows] = await Promise.all([
      getActivePackages(),
      db
        .select({ price: chapters.price, total: count() })
        .from(chapters)
        .innerJoin(novels, eq(chapters.novelId, novels.id))
        .where(and(gt(chapters.price, 0), eq(chapters.state, "published"), eq(novels.visible, true)))
        .groupBy(chapters.price)
        .orderBy(desc(count()), asc(chapters.price))
        .limit(1),
      readerId ? getBalance(readerId) : Promise.resolve({ success: true as const, data: 0 }),
      readerId
        ? db
            .select({
              id: coinLedger.id,
              type: coinLedger.type,
              coins: coinLedger.coins,
              amountIdr: coinLedger.amountIdr,
              ref: coinLedger.ref,
              note: coinLedger.note,
              createdAt: coinLedger.createdAt,
              chapterNo: chapters.no,
              novelTitle: novels.title,
            })
            .from(coinLedger)
            // ref unlock satu bab = id bab (uuid); ref bundel/lainnya tidak cocok dan dibiarkan null
            .leftJoin(
              chapters,
              and(eq(coinLedger.type, "unlock"), sql`${coinLedger.ref} = ${chapters.id}::text`),
            )
            .leftJoin(novels, eq(chapters.novelId, novels.id))
            .where(eq(coinLedger.readerId, readerId))
            .orderBy(desc(coinLedger.createdAt))
        : Promise.resolve([]),
      readerId
        ? db
            .select({ id: coinLedger.id })
            .from(coinLedger)
            .where(
              and(
                eq(coinLedger.readerId, readerId),
                eq(coinLedger.type, "daily_bonus"),
                eq(coinLedger.ref, jakartaDateKey(new Date())),
              ),
            )
            .limit(1)
        : Promise.resolve([]),
    ]);
    if (!balanceResult.success) return { success: false, error: balanceResult.error };

    return {
      success: true,
      data: {
        balance: balanceResult.data,
        packages,
        history,
        bonusClaimedToday: bonusRows.length > 0,
        typicalChapterPrice: typicalRows[0]?.price ?? null,
        rupiahRate: rupiahPerCoinRange(packages),
      },
    };
  } catch (error) {
    console.error("[data/coins.getWallet]", error);
    return { success: false, error: "Dompet gagal dimuat" };
  }
}

type CoinsResult = { success: true; data: { coins: number } } | { success: false; error: string };

// Bonus harian: satu baris per pembaca per tanggal Asia/Jakarta. Constraint unik (reader_id, type, ref)
// membuat klaim kedua — juga dua klaim paralel — tidak menambah koin.
export async function claimDailyBonus(readerId: string, coins: number): Promise<CoinsResult> {
  if (coins <= 0) return { success: false, error: "BONUS_DISABLED" };
  try {
    const inserted = await db
      .insert(coinLedger)
      .values({ readerId, type: "daily_bonus", coins, ref: jakartaDateKey(new Date()) })
      .onConflictDoNothing({ target: [coinLedger.readerId, coinLedger.type, coinLedger.ref] })
      .returning({ id: coinLedger.id });
    if (inserted.length === 0) return { success: false, error: "ALREADY_CLAIMED" };
    return { success: true, data: { coins } };
  } catch (error) {
    console.error("[data/coins.claimDailyBonus]", error);
    return { success: false, error: "Bonus gagal diambil" };
  }
}

// Pembelian SIMULASI (prototipe): ledger topup + package_bonus dalam satu transaksi, ditandai di note.
// Rilis tertutup menggantinya dengan order QRIS (feature 24): ledger hanya ditulis saat webhook sukses.
export async function purchasePackageSimulated(readerId: string, packageId: string): Promise<CoinsResult> {
  try {
    return await db.transaction(async (tx) => {
      const [pkg] = await tx
        .select({ coins: coinPackages.coins, bonus: coinPackages.bonus, priceIdr: coinPackages.priceIdr })
        .from(coinPackages)
        .where(and(eq(coinPackages.id, packageId), eq(coinPackages.active, true)))
        .limit(1);
      if (!pkg) return { success: false, error: "PACKAGE_NOT_FOUND" } as const;
      const orderRef = `sim:${crypto.randomUUID()}`;
      await tx.insert(coinLedger).values({
        readerId,
        type: "topup",
        coins: pkg.coins,
        amountIdr: pkg.priceIdr,
        ref: orderRef,
        note: "Pembelian simulasi (prototipe)",
      });
      if (pkg.bonus > 0) {
        await tx.insert(coinLedger).values({ readerId, type: "package_bonus", coins: pkg.bonus, ref: orderRef });
      }
      return { success: true, data: { coins: pkg.coins + pkg.bonus } } as const;
    });
  } catch (error) {
    console.error("[data/coins.purchasePackageSimulated]", error);
    return { success: false, error: "Pembelian gagal" };
  }
}
