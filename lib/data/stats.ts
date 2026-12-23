import "server-only";

import { and, asc, count, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { chapters, coinLedger, comments, novels, readingEvents, unlocks } from "@/db/schema";
import type { DateRange } from "@/lib/dates";

type Result<T> = { success: true; data: T } | { success: false; error: string };

export type SummaryStats = {
  chaptersUnlocked: number;
  coinsSpent: number;
  topupIdr: number;
  // Tidak dibatasi rentang tanggal: antrean moderasi saat ini
  pendingComments: number;
};

// Kartu Ringkasan dashboard. Pengisian = rupiah dari baris topup (selama prototipe: pembelian simulasi).
export async function getSummaryStats(range: DateRange): Promise<Result<SummaryStats>> {
  await connection();
  try {
    const inRange = <T extends typeof unlocks.createdAt | typeof coinLedger.createdAt>(column: T) =>
      and(gte(column, range.start), lt(column, range.end));
    const [[unlockRow], [spentRow], [topupRow], [pendingRow]] = await Promise.all([
      db.select({ total: count() }).from(unlocks).where(inRange(unlocks.createdAt)),
      db
        .select({ total: sql<number>`coalesce(-sum(${coinLedger.coins}), 0)::int` })
        .from(coinLedger)
        .where(and(eq(coinLedger.type, "unlock"), inRange(coinLedger.createdAt))),
      db
        .select({ total: sql<number>`coalesce(sum(${coinLedger.amountIdr}), 0)::int` })
        .from(coinLedger)
        .where(and(eq(coinLedger.type, "topup"), inRange(coinLedger.createdAt))),
      db.select({ total: count() }).from(comments).where(eq(comments.state, "pending")),
    ]);
    return {
      success: true,
      data: {
        chaptersUnlocked: unlockRow?.total ?? 0,
        coinsSpent: spentRow?.total ?? 0,
        topupIdr: topupRow?.total ?? 0,
        pendingComments: pendingRow?.total ?? 0,
      },
    };
  } catch (error) {
    console.error("[data/stats.getSummaryStats]", error);
    return { success: false, error: "Ringkasan gagal dimuat" };
  }
}

// Jumlah komentar menunggu — badge menu Komentar di sidebar
export async function countPendingComments(): Promise<number> {
  try {
    const [row] = await db.select({ total: count() }).from(comments).where(eq(comments.state, "pending"));
    return row?.total ?? 0;
  } catch (error) {
    console.error("[data/stats.countPendingComments]", error);
    return 0;
  }
}

export type NovelOption = { id: string; title: string; publishedChapters: number };

// Pilihan novel untuk tabel funnel (semua novel, termasuk yang tersembunyi)
export async function getNovelOptions(): Promise<Result<NovelOption[]>> {
  await connection();
  try {
    const rows = await db
      .select({
        id: novels.id,
        title: novels.title,
        publishedChapters: sql<number>`count(${chapters.id}) filter (where ${chapters.state} = 'published')::int`,
      })
      .from(novels)
      .leftJoin(chapters, eq(chapters.novelId, novels.id))
      .groupBy(novels.id)
      .orderBy(asc(novels.title));
    return { success: true, data: rows };
  } catch (error) {
    console.error("[data/stats.getNovelOptions]", error);
    return { success: false, error: "Daftar novel gagal dimuat" };
  }
}

export type FunnelRow = {
  chapterId: string;
  no: number;
  title: string;
  free: boolean;
  // Jumlah pembaca berbeda dalam rentang tanggal yang membuka halaman bab ini (terbaca atau layar terkunci)
  viewed: number;
  // null = bab gratis (tidak ada layar buka)
  prompted: number | null;
  unlocked: number | null;
  // null = bab terbit terakhir (belum ada bab berikutnya)
  continued: number | null;
};

// Funnel per bab satu novel dari reading_events, semuanya pembaca berbeda dalam rentang:
// melihat = chapter_view ATAU unlock_prompt (pembaca bab terkunci juga "melihat" halamannya),
// layar buka tampil = unlock_prompt, dibuka = unlock, lanjut = melihat bab ini DAN bab terbit berikutnya.
export async function getChapterFunnel(novelId: string, range: DateRange): Promise<Result<FunnelRow[]>> {
  await connection();
  try {
    const published = await db
      .select({ id: chapters.id, no: chapters.no, title: chapters.title, price: chapters.price })
      .from(chapters)
      .where(and(eq(chapters.novelId, novelId), eq(chapters.state, "published")))
      .orderBy(asc(chapters.no));
    if (published.length === 0) return { success: true, data: [] };

    const eventsInRange = and(
      eq(readingEvents.novelId, novelId),
      gte(readingEvents.createdAt, range.start),
      lt(readingEvents.createdAt, range.end),
    );
    const [counts, viewedRows, continuedRows] = await Promise.all([
      db
        .select({
          chapterId: readingEvents.chapterId,
          type: readingEvents.type,
          readers: sql<number>`count(distinct ${readingEvents.readerId})::int`,
        })
        .from(readingEvents)
        .where(eventsInRange)
        .groupBy(readingEvents.chapterId, readingEvents.type),
      db
        .select({ chapterId: readingEvents.chapterId, readers: sql<number>`count(distinct ${readingEvents.readerId})::int` })
        .from(readingEvents)
        .where(and(eventsInRange, inArray(readingEvents.type, ["chapter_view", "unlock_prompt"])))
        .groupBy(readingEvents.chapterId),
      db.execute<{ chapter_id: string; continued: number }>(sql`
        with ch as (
          select ${chapters.id} as id, lead(${chapters.id}) over (order by ${chapters.no}) as next_id
          from ${chapters}
          where ${chapters.novelId} = ${novelId} and ${chapters.state} = 'published'
        ),
        views as (
          select distinct ${readingEvents.chapterId} as chapter_id, ${readingEvents.readerId} as reader_id
          from ${readingEvents}
          where ${eventsInRange} and ${readingEvents.type} in ('chapter_view', 'unlock_prompt')
        )
        select ch.id as chapter_id, count(distinct v2.reader_id)::int as continued
        from ch
        join views v1 on v1.chapter_id = ch.id
        join views v2 on v2.chapter_id = ch.next_id and v2.reader_id = v1.reader_id
        group by ch.id
      `),
    ]);

    const countOf = (chapterId: string, type: (typeof readingEvents.$inferSelect)["type"]) =>
      counts.find((row) => row.chapterId === chapterId && row.type === type)?.readers ?? 0;
    const continuedOf = new Map(Array.from(continuedRows, (row) => [row.chapter_id, Number(row.continued)]));

    return {
      success: true,
      data: published.map((chapter, index) => {
        const free = chapter.price === 0;
        return {
          chapterId: chapter.id,
          no: chapter.no,
          title: chapter.title,
          free,
          viewed: viewedRows.find((row) => row.chapterId === chapter.id)?.readers ?? 0,
          prompted: free ? null : countOf(chapter.id, "unlock_prompt"),
          unlocked: free ? null : countOf(chapter.id, "unlock"),
          continued: index === published.length - 1 ? null : (continuedOf.get(chapter.id) ?? 0),
        };
      }),
    };
  } catch (error) {
    console.error("[data/stats.getChapterFunnel]", error);
    return { success: false, error: "Data funnel gagal dimuat" };
  }
}
