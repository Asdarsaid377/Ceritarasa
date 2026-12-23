import "server-only";

import { and, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { coinLedger, unlocks, user } from "@/db/schema";

type ConfirmAgeResult = { success: true } | { success: false; error: string };

// Catat konfirmasi usia 18+. Hanya mengisi sekali — waktu konfirmasi pertama tidak pernah ditimpa.
export async function confirmReaderAge(readerId: string): Promise<ConfirmAgeResult> {
  try {
    await db
      .update(user)
      .set({ ageConfirmedAt: new Date() })
      .where(and(eq(user.id, readerId), isNull(user.ageConfirmedAt)));
    return { success: true };
  } catch (error) {
    console.error("[data/readers.confirmReaderAge]", error);
    return { success: false, error: "Konfirmasi usia gagal disimpan" };
  }
}

// ─── Dashboard: daftar pembaca (feature 18). Pemanggil wajib sudah lolos requireAdmin(). ─────────────────

export const READERS_PAGE = 50;
export const READERS_MAX = 1000;

// Nama & kontak yang ditampilkan ke owner. Pembaca anonim belum punya nama/kontak → kode perangkat
// dari id sesi (stabil, tidak membuka data apa pun). Email placeholder Better Auth tidak pernah ditampilkan.
export function readerIdentity(row: { id: string; name: string; email: string; isAnonymous: boolean | null }): { name: string; contact: string } {
  const device = `Perangkat #${row.id.slice(0, 6).toUpperCase()}`;
  if (row.isAnonymous) return { name: "Pembaca anonim", contact: device };
  return { name: row.name, contact: row.email };
}

export type AdminReader = {
  id: string;
  name: string;
  contact: string;
  // Label singkat untuk kabar & transaksi: nama, atau kode perangkat untuk pembaca anonim
  shortName: string;
  balance: number;
  unlockedCount: number;
  ageConfirmed: boolean;
  createdAt: Date;
};

// Pembaca terbaru dulu. `limit` bertambah lewat "Muat pembaca lainnya"; hasMore = masih ada baris lain.
export async function getAdminReaders(
  limit: number,
): Promise<{ success: true; data: { readers: AdminReader[]; hasMore: boolean } } | { success: false; error: string }> {
  await connection();
  try {
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        isAnonymous: user.isAnonymous,
        ageConfirmedAt: user.ageConfirmedAt,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(eq(user.role, "reader"))
      .orderBy(desc(user.createdAt), desc(user.id))
      .limit(limit + 1);
    const page = rows.slice(0, limit);
    const ids = page.map((row) => row.id);
    // Saldo = SUM ledger; dihitung hanya untuk pembaca di halaman ini
    const [balances, opened] = ids.length
      ? await Promise.all([
          db
            .select({ readerId: coinLedger.readerId, total: sql<number>`sum(${coinLedger.coins})::int` })
            .from(coinLedger)
            .where(inArray(coinLedger.readerId, ids))
            .groupBy(coinLedger.readerId),
          db
            .select({ readerId: unlocks.readerId, total: count() })
            .from(unlocks)
            .where(inArray(unlocks.readerId, ids))
            .groupBy(unlocks.readerId),
        ])
      : [[], []];
    const balanceOf = new Map(balances.map((row) => [row.readerId, row.total]));
    const openedOf = new Map(opened.map((row) => [row.readerId, row.total]));
    const readers = page.map((row) => {
      const identity = readerIdentity(row);
      return {
        id: row.id,
        ...identity,
        shortName: row.isAnonymous ? identity.contact : identity.name,
        balance: balanceOf.get(row.id) ?? 0,
        unlockedCount: openedOf.get(row.id) ?? 0,
        ageConfirmed: row.ageConfirmedAt !== null,
        createdAt: row.createdAt,
      };
    });
    return { success: true, data: { readers, hasMore: rows.length > limit } };
  } catch (error) {
    console.error("[data/readers.getAdminReaders]", error);
    return { success: false, error: "Daftar pembaca gagal dimuat" };
  }
}
