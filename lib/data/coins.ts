import "server-only";

import { and, asc, count, desc, eq, gt, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { connection } from "next/server";

import { db } from "@/db";
import { chapters, coinLedger, coinPackages, novels, readingEvents, unlocks, user } from "@/db/schema";
import { jakartaDateKey } from "@/lib/dates";
import { bundleOffer, rupiahPerCoinRange, splitBundlePrice, type RupiahRange } from "@/lib/pricing";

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
// Harga bab berbayar terbit yang paling sering dipakai ("1 bab = N koin" di Dompet, "Cukup untuk N bab" di form paket).
// Harga bab bisa berbeda per bab — tidak ada satu harga global. null = belum ada bab berbayar.
export async function typicalChapterPrice(): Promise<number | null> {
  const [row] = await db
    .select({ price: chapters.price, total: count() })
    .from(chapters)
    .innerJoin(novels, eq(chapters.novelId, novels.id))
    .where(and(gt(chapters.price, 0), eq(chapters.state, "published"), eq(novels.visible, true)))
    .groupBy(chapters.price)
    .orderBy(desc(count()), asc(chapters.price))
    .limit(1);
  return row?.price ?? null;
}

export async function getWallet(readerId: string | null): Promise<WalletResult> {
  await connection();
  try {
    const [packages, typicalPrice, balanceResult, history, bonusClaimedToday] = await Promise.all([
      getActivePackages(),
      typicalChapterPrice(),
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
      readerId ? hasClaimedDailyBonus(readerId) : Promise.resolve(false),
    ]);
    if (!balanceResult.success) return { success: false, error: balanceResult.error };

    return {
      success: true,
      data: {
        balance: balanceResult.data,
        packages,
        history,
        bonusClaimedToday,
        typicalChapterPrice: typicalPrice,
        rupiahRate: rupiahPerCoinRange(packages),
      },
    };
  } catch (error) {
    console.error("[data/coins.getWallet]", error);
    return { success: false, error: "Dompet gagal dimuat" };
  }
}

// Sudah mengambil bonus harian hari ini (tanggal Asia/Jakarta)?
export async function hasClaimedDailyBonus(readerId: string): Promise<boolean> {
  const rows = await db
    .select({ id: coinLedger.id })
    .from(coinLedger)
    .where(
      and(
        eq(coinLedger.readerId, readerId),
        eq(coinLedger.type, "daily_bonus"),
        eq(coinLedger.ref, jakartaDateKey(new Date())),
      ),
    )
    .limit(1);
  return rows.length > 0;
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

export type UnlockRequest = { kind: "chapter"; chapterId: string } | { kind: "bundle"; novelId: string };

export type UnlockOutcome = {
  // 0 = tidak ada yang perlu dibuka (ketukan ganda, bab gratis, atau sudah terbuka) — tidak ada koin terpotong
  unlockedCount: number;
  coins: number;
  balance: number;
  // Nomor bab pertama yang baru terbuka
  firstNo: number | null;
};

export type UnlockError = "NO_READER" | "NOT_FOUND" | "BUNDLE_UNAVAILABLE" | "PRICE_CHANGED" | "INSUFFICIENT_BALANCE" | "FAILED";

type UnlockResult = { success: true; data: UnlockOutcome } | { success: false; error: UnlockError };

// Buka satu bab atau semua bab sisa (bundel) dalam SATU transaksi (database-standards.md → Koin):
// kunci baris pembaca → bab terkunci + harga saat ini → saldo → unlocks → satu baris ledger → event `unlock`.
// `expectedCoins` = harga yang dilihat & dikonfirmasi pembaca; bila harga/isi bundel berubah → PRICE_CHANGED.
export async function unlockChapters(
  readerId: string,
  request: UnlockRequest,
  expectedCoins: number,
  discountPercent: number,
): Promise<UnlockResult> {
  try {
    return await db.transaction(async (tx): Promise<UnlockResult> => {
      // Permintaan paralel dari pembaca yang sama mengantre di sini, jadi saldo tidak terpakai dua kali
      const [readerRow] = await tx.select({ id: user.id }).from(user).where(eq(user.id, readerId)).for("update");
      if (!readerRow) return { success: false, error: "NO_READER" };

      const scope = request.kind === "chapter" ? eq(chapters.id, request.chapterId) : eq(chapters.novelId, request.novelId);
      const candidates = await tx
        .select({
          id: chapters.id,
          no: chapters.no,
          price: chapters.price,
          novelId: chapters.novelId,
          novelTitle: novels.title,
          unlockedAt: unlocks.createdAt,
        })
        .from(chapters)
        .innerJoin(novels, eq(chapters.novelId, novels.id))
        .leftJoin(unlocks, and(eq(unlocks.chapterId, chapters.id), eq(unlocks.readerId, readerId)))
        .where(and(scope, eq(chapters.state, "published"), eq(novels.visible, true)))
        .orderBy(asc(chapters.no));
      if (candidates.length === 0) return { success: false, error: "NOT_FOUND" };

      const [balanceRow] = await tx
        .select({ total: sql<number>`coalesce(sum(${coinLedger.coins}), 0)::int` })
        .from(coinLedger)
        .where(eq(coinLedger.readerId, readerId));
      const balance = balanceRow?.total ?? 0;

      const locked = candidates.filter((chapter) => chapter.price > 0 && chapter.unlockedAt === null);
      // Ketukan ganda / sudah terbuka / bab gratis: tidak ada yang dipotong
      if (locked.length === 0) return { success: true, data: { unlockedCount: 0, coins: 0, balance, firstNo: null } };

      const prices = locked.map((chapter) => chapter.price);
      const fullCoins = prices.reduce((sum, price) => sum + price, 0);
      let cost = fullCoins;
      let shares = prices;
      if (request.kind === "bundle") {
        const offer = bundleOffer(locked.length, fullCoins, discountPercent);
        if (offer === null) return { success: false, error: "BUNDLE_UNAVAILABLE" };
        cost = offer;
        shares = splitBundlePrice(prices, offer);
      }
      if (cost !== expectedCoins) return { success: false, error: "PRICE_CHANGED" };
      if (balance < cost) return { success: false, error: "INSUFFICIENT_BALANCE" };

      const inserted = await tx
        .insert(unlocks)
        .values(locked.map((chapter, index) => ({ readerId, chapterId: chapter.id, pricePaid: shares[index] })))
        .onConflictDoNothing({ target: [unlocks.readerId, unlocks.chapterId] })
        .returning({ chapterId: unlocks.chapterId });
      if (inserted.length === 0) return { success: true, data: { unlockedCount: 0, coins: 0, balance, firstNo: null } };
      // Sebagian sudah terbuka oleh transaksi lain = harga tidak lagi cocok: batalkan semuanya
      if (inserted.length !== locked.length) throw new Error("Sebagian bab sudah terbuka di transaksi lain");

      const first = locked[0];
      if (cost > 0) {
        await tx.insert(coinLedger).values({
          readerId,
          type: "unlock",
          coins: -cost,
          ref: request.kind === "chapter" ? first.id : `bundle:${first.novelId}:${Date.now()}`,
          // Riwayat Dompet menampilkan bundel dari catatan ini: "<n> bab · <judul novel>"
          note: request.kind === "bundle" ? `${locked.length} bab · ${first.novelTitle}` : null,
        });
      }
      await tx
        .insert(readingEvents)
        .values(locked.map((chapter) => ({ readerId, novelId: chapter.novelId, chapterId: chapter.id, type: "unlock" as const })));

      return { success: true, data: { unlockedCount: locked.length, coins: cost, balance: balance - cost, firstNo: first.no } };
    });
  } catch (error) {
    console.error("[data/coins.unlockChapters]", error);
    return { success: false, error: "FAILED" };
  }
}

// ─── Dashboard: paket koin (feature 17). Pemanggil wajib sudah lolos requireAdmin(). ─────────────────

export const PACKAGE_COINS_MAX = 100_000;
export const PACKAGE_PRICE_MAX = 100_000_000;
export const PACKAGE_LABEL_MAX = 16;

export type AdminPackage = CoinPackage & { active: boolean };

export async function getAdminPackages(): Promise<
  { success: true; data: { packages: AdminPackage[]; typicalPrice: number | null } } | { success: false; error: string }
> {
  await connection();
  try {
    const [rows, typicalPrice] = await Promise.all([
      db
        .select({
          id: coinPackages.id,
          coins: coinPackages.coins,
          bonus: coinPackages.bonus,
          priceIdr: coinPackages.priceIdr,
          label: coinPackages.label,
          active: coinPackages.active,
        })
        .from(coinPackages)
        .orderBy(asc(coinPackages.sort), asc(coinPackages.createdAt)),
      typicalChapterPrice(),
    ]);
    return { success: true, data: { packages: rows, typicalPrice } };
  } catch (error) {
    console.error("[data/coins.getAdminPackages]", error);
    return { success: false, error: "Daftar paket gagal dimuat" };
  }
}

export type PackageInput = { coins: number; bonus: number; priceIdr: number; label: string | null; active: boolean };

// Paket baru masuk urutan terakhir. Mengubah paket tidak menyentuh ledger: pembelian lama tetap tercatat apa adanya.
export async function savePackage(id: string | null, input: PackageInput): Promise<{ success: true } | { success: false; error: "NOT_FOUND" | "UNKNOWN" }> {
  try {
    if (id === null) {
      await db.insert(coinPackages).values({ ...input, sort: sql`(select coalesce(max(${coinPackages.sort}), -1) + 1 from ${coinPackages})` });
      return { success: true };
    }
    const rows = await db.update(coinPackages).set(input).where(eq(coinPackages.id, id)).returning({ id: coinPackages.id });
    return rows.length === 1 ? { success: true } : { success: false, error: "NOT_FOUND" };
  } catch (error) {
    console.error("[data/coins.savePackage]", error);
    return { success: false, error: "UNKNOWN" };
  }
}

export async function setPackageActive(id: string, active: boolean): Promise<boolean> {
  try {
    const rows = await db.update(coinPackages).set({ active }).where(eq(coinPackages.id, id)).returning({ id: coinPackages.id });
    return rows.length === 1;
  } catch (error) {
    console.error("[data/coins.setPackageActive]", error);
    return false;
  }
}

// ─── Dashboard: koreksi saldo & daftar transaksi (feature 18). Pemanggil wajib sudah lolos requireAdmin(). ─

export const ADJUSTMENT_MAX = 99_999;
export const ADJUSTMENT_REASON_MAX = 200;
export const TRANSACTIONS_PAGE = 50;
export const TRANSACTIONS_MAX = 1000;

export type AdjustError = "NOT_FOUND" | "NEGATIVE_BALANCE" | "UNKNOWN";

// Koreksi saldo = baris ledger `adjustment` baru (positif/negatif) dengan alasan; ledger tidak pernah diubah.
// Baris pembaca dikunci seperti buka bab, jadi saldo yang dicek tetap benar saat ada transaksi lain.
// `requestId` (dibuat sekali per dialog) jadi ref unik: kirim ulang yang sama tidak mencatat dua kali.
export async function adjustBalance(
  readerId: string,
  coins: number,
  reason: string,
  requestId: string,
): Promise<{ success: true; data: { balance: number } } | { success: false; error: AdjustError }> {
  try {
    return await db.transaction(async (tx) => {
      const [readerRow] = await tx
        .select({ id: user.id })
        .from(user)
        .where(and(eq(user.id, readerId), eq(user.role, "reader")))
        .for("update");
      if (!readerRow) return { success: false, error: "NOT_FOUND" } as const;
      const ref = `adj:${requestId}`;
      const [already] = await tx
        .select({ id: coinLedger.id })
        .from(coinLedger)
        .where(and(eq(coinLedger.readerId, readerId), eq(coinLedger.type, "adjustment"), eq(coinLedger.ref, ref)))
        .limit(1);
      const [row] = await tx
        .select({ total: sql<number>`coalesce(sum(${coinLedger.coins}), 0)::int` })
        .from(coinLedger)
        .where(eq(coinLedger.readerId, readerId));
      const balance = row?.total ?? 0;
      if (already) return { success: true, data: { balance } } as const;
      if (balance + coins < 0) return { success: false, error: "NEGATIVE_BALANCE" } as const;
      await tx.insert(coinLedger).values({ readerId, type: "adjustment", coins, ref, note: reason });
      return { success: true, data: { balance: balance + coins } } as const;
    });
  } catch (error) {
    console.error("[data/coins.adjustBalance]", error);
    return { success: false, error: "UNKNOWN" };
  }
}

export type LedgerType = (typeof coinLedger.$inferSelect)["type"];

export type AdminTransaction = {
  id: string;
  createdAt: Date;
  readerId: string;
  readerName: string;
  isAnonymous: boolean;
  type: LedgerType;
  coins: number;
  amountIdr: number | null;
  ref: string | null;
  note: string | null;
  // Unlock satu bab (ref = id bab)
  chapterNo: number | null;
  novelTitle: string | null;
  // Bonus paket: jumlah koin paket dari baris topup dengan ref yang sama
  packageCoins: number | null;
};

// Semua transaksi, terbaru dulu, opsional disaring per tipe. Hanya baca — tidak ada jalur ubah/hapus.
export async function getAdminTransactions(
  type: LedgerType | null,
  limit: number,
): Promise<{ success: true; data: { transactions: AdminTransaction[]; hasMore: boolean; total: number } } | { success: false; error: string }> {
  await connection();
  try {
    const topup = alias(coinLedger, "topup");
    const [rows, [{ total }]] = await Promise.all([
      db
        .select({
          id: coinLedger.id,
          createdAt: coinLedger.createdAt,
          readerId: coinLedger.readerId,
          readerName: user.name,
          isAnonymous: sql<boolean>`coalesce(${user.isAnonymous}, false)`,
          type: coinLedger.type,
          coins: coinLedger.coins,
          amountIdr: coinLedger.amountIdr,
          ref: coinLedger.ref,
          note: coinLedger.note,
          chapterNo: chapters.no,
          novelTitle: novels.title,
          packageCoins: topup.coins,
        })
        .from(coinLedger)
        .innerJoin(user, eq(coinLedger.readerId, user.id))
        .leftJoin(chapters, and(eq(coinLedger.type, "unlock"), sql`${coinLedger.ref} = ${chapters.id}::text`))
        .leftJoin(novels, eq(chapters.novelId, novels.id))
        .leftJoin(
          topup,
          and(eq(coinLedger.type, "package_bonus"), eq(topup.type, "topup"), eq(topup.readerId, coinLedger.readerId), eq(topup.ref, coinLedger.ref)),
        )
        .where(type ? eq(coinLedger.type, type) : undefined)
        .orderBy(desc(coinLedger.createdAt), desc(coinLedger.id))
        .limit(limit + 1),
      db.select({ total: count() }).from(coinLedger),
    ]);
    return { success: true, data: { transactions: rows.slice(0, limit), hasMore: rows.length > limit, total } };
  } catch (error) {
    console.error("[data/coins.getAdminTransactions]", error);
    return { success: false, error: "Daftar transaksi gagal dimuat" };
  }
}

