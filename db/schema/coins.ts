import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { chapters } from "./catalog";
import { createdAtColumn, timestamps } from "./columns";

export const coinPackages = pgTable(
  "coin_packages",
  {
    id: uuid().primaryKey().defaultRandom(),
    coins: integer().notNull(),
    bonus: integer().notNull().default(0),
    priceIdr: integer().notNull(),
    // Label opsional, mis. "Paling hemat"
    label: text(),
    sort: integer().notNull().default(0),
    active: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [
    check("coin_packages_coins_positive", sql`${t.coins} > 0`),
    check("coin_packages_bonus_non_negative", sql`${t.bonus} >= 0`),
    check("coin_packages_price_positive", sql`${t.priceIdr} > 0`),
  ],
);

export const ledgerType = pgEnum("ledger_type", [
  "topup",
  "package_bonus",
  "daily_bonus",
  "unlock",
  "adjustment",
]);

// Saldo = SUM(coins) per reader. Baris tidak pernah di-UPDATE/DELETE (dijaga trigger).
export const coinLedger = pgTable(
  "coin_ledger",
  {
    id: uuid().primaryKey().defaultRandom(),
    // Riwayat uang tidak boleh hilang diam-diam: user dengan ledger/unlock tidak bisa dihapus
    readerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    type: ledgerType().notNull(),
    // Positif = masuk, negatif = keluar
    coins: integer().notNull(),
    // Rupiah yang dibayar — hanya untuk topup
    amountIdr: integer(),
    // Kunci idempoten: tanggal Asia/Jakarta (daily_bonus), id order (topup), id bab / bundel (unlock)
    ref: text(),
    // Alasan koreksi (adjustment) atau keterangan lain
    note: text(),
    ...createdAtColumn,
  },
  (t) => [
    unique("coin_ledger_reader_type_ref_unique").on(t.readerId, t.type, t.ref),
    index("coin_ledger_reader_id_idx").on(t.readerId),
    index("coin_ledger_created_at_idx").on(t.createdAt),
    check(
      "coin_ledger_coins_sign",
      sql`(${t.type} = 'unlock' and ${t.coins} < 0)
        or (${t.type} in ('topup', 'package_bonus', 'daily_bonus') and ${t.coins} > 0)
        or (${t.type} = 'adjustment' and ${t.coins} <> 0)`,
    ),
    check("coin_ledger_amount_non_negative", sql`${t.amountIdr} is null or ${t.amountIdr} >= 0`),
  ],
);

// Akses bab permanen. Tidak pernah di-UPDATE/DELETE (dijaga trigger).
export const unlocks = pgTable(
  "unlocks",
  {
    // Riwayat uang tidak boleh hilang diam-diam: user dengan ledger/unlock tidak bisa dihapus
    readerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    chapterId: uuid()
      .notNull()
      .references(() => chapters.id, { onDelete: "restrict" }),
    // Harga saat dibuka — perubahan harga bab tidak menyentuh baris ini
    pricePaid: integer().notNull(),
    ...createdAtColumn,
  },
  (t) => [
    primaryKey({ name: "unlocks_pk", columns: [t.readerId, t.chapterId] }),
    index("unlocks_chapter_id_idx").on(t.chapterId),
    check("unlocks_price_paid_non_negative", sql`${t.pricePaid} >= 0`),
  ],
);
