import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { timestamps } from "./columns";

export const novelStatus = pgEnum("novel_status", ["ongoing", "completed", "coming_soon"]);
// "adult" = label 18+ di sampul dan halaman detail
export const ageRating = pgEnum("age_rating", ["general", "adult"]);
export const chapterState = pgEnum("chapter_state", ["draft", "published"]);

export const genres = pgTable("genres", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull().unique(),
  sort: integer().notNull().default(0),
  ...timestamps,
});

export const novels = pgTable(
  "novels",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    title: text().notNull(),
    synopsis: text().notNull().default(""),
    genreId: uuid().references(() => genres.id, { onDelete: "set null" }),
    tags: text().array().notNull().default(sql`'{}'::text[]`),
    ageRating: ageRating().notNull().default("general"),
    status: novelStatus().notNull().default("ongoing"),
    // Path relatif di UPLOAD_DIR, mis. covers/<uuid>.webp
    coverPath: text(),
    // Siap untuk penulis lain; penulis dihapus → novel tetap ada tanpa penulis
    authorId: text().references(() => user.id, { onDelete: "set null" }),
    visible: boolean().notNull().default(false),
    // Dihitung ulang setiap bab terbit (feature 15)
    wordCount: integer().notNull().default(0),
    ...timestamps,
  },
  (t) => [index("novels_genre_id_idx").on(t.genreId)],
);

export const chapters = pgTable(
  "chapters",
  {
    id: uuid().primaryKey().defaultRandom(),
    novelId: uuid()
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    no: integer().notNull(),
    title: text().notNull(),
    // Teks polos, paragraf dipisah baris kosong. Tidak pernah HTML.
    body: text().notNull().default(""),
    // Harga dalam koin. 0 = gratis.
    price: integer().notNull().default(0),
    state: chapterState().notNull().default("draft"),
    publishedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    unique("chapters_novel_id_no_unique").on(t.novelId, t.no),
    check("chapters_no_positive", sql`${t.no} > 0`),
    check("chapters_price_non_negative", sql`${t.price} >= 0`),
  ],
);

export const banners = pgTable(
  "banners",
  {
    id: uuid().primaryKey().defaultRandom(),
    novelId: uuid()
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    title: text().notNull(),
    // Kalimat ajakan di bawah judul banner
    ctaText: text().notNull().default(""),
    sort: integer().notNull().default(0),
    visible: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [index("banners_novel_id_idx").on(t.novelId)],
);

export const shelves = pgTable("shelves", {
  id: uuid().primaryKey().defaultRandom(),
  title: text().notNull(),
  // Urutan isi rak = urutan array. Tanpa FK per elemen: query wajib mengabaikan id novel yang sudah tidak ada / tersembunyi.
  novelIds: uuid().array().notNull().default(sql`'{}'::uuid[]`),
  sort: integer().notNull().default(0),
  visible: boolean().notNull().default(true),
  ...timestamps,
});
