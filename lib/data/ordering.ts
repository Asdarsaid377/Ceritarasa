import "server-only";

import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { banners, coinPackages, genres, shelves } from "@/db/schema";

// Daftar dashboard yang urutannya diatur owner lewat tombol naik/turun (kolom `sort`).
export type Orderable = typeof banners | typeof shelves | typeof genres | typeof coinPackages;

type WriteResult = { success: true } | { success: false; error: "NOT_FOUND" | "UNKNOWN" };

// Naik/turun satu posisi. Urutan seluruh daftar ditulis ulang 0..n-1 dalam satu transaksi
// (baris dikunci), sehingga nilai `sort` ganda/berlubang dari data lama ikut rapi.
export async function moveItem(table: Orderable, id: string, direction: "up" | "down"): Promise<WriteResult> {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx
        .select({ id: table.id })
        .from(table)
        .orderBy(asc(table.sort), asc(table.createdAt))
        .for("update");
      const index = rows.findIndex((row) => row.id === id);
      if (index === -1) return { success: false, error: "NOT_FOUND" } as const;
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= rows.length) return { success: true } as const;
      const order = rows.map((row) => row.id);
      [order[index], order[target]] = [order[target], order[index]];
      for (const [sort, rowId] of order.entries()) {
        await tx.update(table).set({ sort }).where(eq(table.id, rowId));
      }
      return { success: true } as const;
    });
  } catch (error) {
    console.error("[data/ordering.moveItem]", error);
    return { success: false, error: "UNKNOWN" };
  }
}
