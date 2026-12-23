import { timestamp } from "drizzle-orm/pg-core";

// Kolom timestamp standar (database-standards.md → Konvensi Schema).
// Dipakai dengan spread: { ...timestamps }. Tipe sengaja diinferensikan Drizzle.

export const createdAtColumn = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
};

export const timestamps = {
  ...createdAtColumn,
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};
