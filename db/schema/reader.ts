import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { chapters, novels } from "./catalog";
import { createdAtColumn, timestamps } from "./columns";

// Semua kolom reader_id di file ini: FK ke "user"(id) ON DELETE CASCADE.

export const commentState = pgEnum("comment_state", ["pending", "approved", "hidden"]);

export const comments = pgTable(
  "comments",
  {
    id: uuid().primaryKey().defaultRandom(),
    novelId: uuid()
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    readerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    // Nama yang ditampilkan, diisi pembaca saat menulis (disimpan per komentar: yang disetujui owner = yang tampil)
    authorName: text().notNull(),
    body: text().notNull(),
    state: commentState().notNull().default("pending"),
    ...timestamps,
  },
  (t) => [
    index("comments_novel_id_state_idx").on(t.novelId, t.state),
    index("comments_reader_id_idx").on(t.readerId),
    check("comments_body_length", sql`char_length(${t.body}) between 1 and 2000`),
    check("comments_author_name_length", sql`char_length(${t.authorName}) between 1 and 40`),
  ],
);

// Bab terakhir yang dibaca per novel, untuk "Lanjut baca"
export const progress = pgTable(
  "progress",
  {
    readerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    novelId: uuid()
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    chapterId: uuid()
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    // Posisi gulir dalam per mil (0–1000) dari tinggi teks bab
    position: integer().notNull().default(0),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    primaryKey({ name: "progress_pk", columns: [t.readerId, t.novelId] }),
    check("progress_position_range", sql`${t.position} between 0 and 1000`),
  ],
);

// "Rak saya" — novel yang disimpan pembaca
export const libraryItems = pgTable(
  "library_items",
  {
    readerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    novelId: uuid()
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    ...createdAtColumn,
  },
  (t) => [primaryKey({ name: "library_items_pk", columns: [t.readerId, t.novelId] })],
);

export const readingEventType = pgEnum("reading_event_type", [
  "chapter_view",
  "chapter_finish",
  "unlock_prompt",
  "unlock",
]);

// Funnel per bab: di bab berapa pembaca membayar dan di bab berapa berhenti
export const readingEvents = pgTable(
  "reading_events",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    readerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    novelId: uuid()
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    chapterId: uuid()
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    type: readingEventType().notNull(),
    ...createdAtColumn,
  },
  (t) => [
    index("reading_events_novel_chapter_type_idx").on(t.novelId, t.chapterId, t.type),
    index("reading_events_reader_id_idx").on(t.readerId),
    index("reading_events_created_at_idx").on(t.createdAt),
  ],
);
