import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// Satu baris per kunci. Bentuk nilai divalidasi oleh lib/settings.ts saat dibaca dan ditulis.
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});
