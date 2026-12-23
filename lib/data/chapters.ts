import "server-only";

import { and, asc, desc, eq, gt, inArray, isNull, lt, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { chapters, novels, progress, readingEvents, unlocks } from "@/db/schema";

// Cuplikan bab terkunci = N paragraf pertama (paragraf dipisah baris kosong)
const EXCERPT_PARAGRAPHS = 2;

export type ChapterAccess = "free" | "unlocked" | "locked";

export type ChapterMeta = {
  id: string;
  no: number;
  title: string;
  price: number;
};

export type NeighborChapter = ChapterMeta & { access: ChapterAccess };

type ChapterBase = {
  novel: { id: string; slug: string; title: string };
  chapter: ChapterMeta;
  prev: NeighborChapter | null;
  next: NeighborChapter | null;
};

// Union: isi lengkap hanya ada di cabang terbaca. Cabang terkunci tidak pernah membawa `body`.
export type ChapterForReader =
  | (ChapterBase & { locked: false; access: "free" | "unlocked"; body: string; position: number })
  | (ChapterBase & { locked: true; excerpt: string });

type ChapterResult = { success: true; data: ChapterForReader | null } | { success: false; error: string };

function accessOf(price: number, unlocked: boolean): ChapterAccess {
  if (price === 0) return "free";
  return unlocked ? "unlocked" : "locked";
}

// Bab yang sudah dibuka pembaca ini, dari daftar id bab
async function unlockedChapterIds(readerId: string | null, chapterIds: string[]): Promise<Set<string>> {
  if (!readerId || chapterIds.length === 0) return new Set();
  const rows = await db
    .select({ chapterId: unlocks.chapterId })
    .from(unlocks)
    .where(and(eq(unlocks.readerId, readerId), inArray(unlocks.chapterId, chapterIds)));
  return new Set(rows.map((row) => row.chapterId));
}

// SATU-SATUNYA pintu isi bab untuk pembaca. Novel harus tampil dan bab harus `published`.
// Bab terkunci: kolom `body` tidak di-select — cuplikan dipotong oleh PostgreSQL, sehingga isi bab
// tidak pernah meninggalkan database. `readerId` wajib dari sesi (null = belum ada sesi).
export async function getChapterForReader(
  readerId: string | null,
  novelSlug: string,
  no: number,
): Promise<ChapterResult> {
  await connection();
  try {
    const [row] = await db
      .select({
        novel: { id: novels.id, slug: novels.slug, title: novels.title },
        chapter: { id: chapters.id, no: chapters.no, title: chapters.title, price: chapters.price },
      })
      .from(chapters)
      .innerJoin(novels, eq(chapters.novelId, novels.id))
      .where(
        and(
          eq(novels.slug, novelSlug),
          eq(novels.visible, true),
          eq(chapters.no, no),
          eq(chapters.state, "published"),
        ),
      )
      .limit(1);
    if (!row) return { success: true, data: null };

    const publishedOfNovel = and(eq(chapters.novelId, row.novel.id), eq(chapters.state, "published"));
    const neighborColumns = { id: chapters.id, no: chapters.no, title: chapters.title, price: chapters.price };
    const [[prevRow], [nextRow]] = await Promise.all([
      db.select(neighborColumns).from(chapters).where(and(publishedOfNovel, lt(chapters.no, no))).orderBy(desc(chapters.no)).limit(1),
      db.select(neighborColumns).from(chapters).where(and(publishedOfNovel, gt(chapters.no, no))).orderBy(asc(chapters.no)).limit(1),
    ]);

    const unlocked = await unlockedChapterIds(
      readerId,
      [row.chapter, prevRow, nextRow]
        .filter((chapter): chapter is ChapterMeta => chapter !== undefined && chapter.price > 0)
        .map((chapter) => chapter.id),
    );
    const neighbor = (chapter: ChapterMeta | undefined): NeighborChapter | null =>
      chapter ? { ...chapter, access: accessOf(chapter.price, unlocked.has(chapter.id)) } : null;
    const base: ChapterBase = { ...row, prev: neighbor(prevRow), next: neighbor(nextRow) };
    const access = accessOf(row.chapter.price, unlocked.has(row.chapter.id));

    if (access === "locked") {
      const [excerptRow] = await db
        .select({
          // Regex dalam string standar (SQL menerima '\n\s*\n' apa adanya = pola regex), pemisah hasil dalam E-string (baris baru asli)
          excerpt: sql<string>`array_to_string((regexp_split_to_array(trim(${chapters.body}), '\\n\\s*\\n'))[1:${sql.raw(String(EXCERPT_PARAGRAPHS))}], E'\\n\\n')`,
        })
        .from(chapters)
        .where(eq(chapters.id, row.chapter.id));
      return { success: true, data: { ...base, locked: true, excerpt: excerptRow?.excerpt ?? "" } };
    }

    const [[bodyRow], [progressRow]] = await Promise.all([
      db.select({ body: chapters.body }).from(chapters).where(eq(chapters.id, row.chapter.id)),
      readerId
        ? db
            .select({ chapterId: progress.chapterId, position: progress.position })
            .from(progress)
            .where(and(eq(progress.readerId, readerId), eq(progress.novelId, row.novel.id)))
            .limit(1)
        : Promise.resolve([]),
    ]);
    const position = progressRow?.chapterId === row.chapter.id ? progressRow.position : 0;
    return { success: true, data: { ...base, locked: false, access, body: bodyRow?.body ?? "", position } };
  } catch (error) {
    console.error("[data/chapters.getChapterForReader]", error);
    return { success: false, error: "Bab gagal dimuat" };
  }
}

// Bab berbayar terbit yang belum dibuka pembaca — dasar penawaran "buka semua bab sisa" (bundel).
// Gagal dimuat → null: sheet tetap bisa membuka satu bab tanpa pilihan bundel.
export async function getLockedSummary(
  readerId: string | null,
  novelId: string,
): Promise<{ count: number; coins: number } | null> {
  try {
    const [row] = await db
      .select({
        count: sql<number>`count(*)::int`,
        coins: sql<number>`coalesce(sum(${chapters.price}), 0)::int`,
      })
      .from(chapters)
      .leftJoin(unlocks, and(eq(unlocks.chapterId, chapters.id), eq(unlocks.readerId, readerId ?? "")))
      .where(and(eq(chapters.novelId, novelId), eq(chapters.state, "published"), gt(chapters.price, 0), isNull(unlocks.chapterId)));
    return { count: row?.count ?? 0, coins: row?.coins ?? 0 };
  } catch (error) {
    console.error("[data/chapters.getLockedSummary]", error);
    return null;
  }
}

// Status akses satu bab (tanpa isi) — dipakai Server Action untuk memvalidasi progress & event
async function chapterAccessForReader(
  readerId: string,
  chapterId: string,
): Promise<{ novelId: string; access: ChapterAccess } | null> {
  const [row] = await db
    .select({ novelId: chapters.novelId, price: chapters.price })
    .from(chapters)
    .innerJoin(novels, eq(chapters.novelId, novels.id))
    .where(and(eq(chapters.id, chapterId), eq(chapters.state, "published"), eq(novels.visible, true)))
    .limit(1);
  if (!row) return null;
  const unlocked = row.price > 0 ? await unlockedChapterIds(readerId, [chapterId]) : new Set<string>();
  return { novelId: row.novelId, access: accessOf(row.price, unlocked.has(chapterId)) };
}

type WriteResult = { success: true } | { success: false; error: string };

// Simpan bab terakhir + posisi gulir (per mil). Hanya bab yang memang bisa dibaca pembaca ini.
export async function saveReadingProgress(readerId: string, chapterId: string, position: number): Promise<WriteResult> {
  try {
    const target = await chapterAccessForReader(readerId, chapterId);
    if (!target || target.access === "locked") return { success: false, error: "CHAPTER_NOT_READABLE" };
    await db
      .insert(progress)
      .values({ readerId, novelId: target.novelId, chapterId, position })
      .onConflictDoUpdate({
        target: [progress.readerId, progress.novelId],
        set: { chapterId, position, updatedAt: new Date() },
      });
    return { success: true };
  } catch (error) {
    console.error("[data/chapters.saveReadingProgress]", error);
    return { success: false, error: "Progress gagal disimpan" };
  }
}

export type ReadingEventType = "chapter_view" | "chapter_finish" | "unlock_prompt";

// Catat event funnel. chapter_view/chapter_finish hanya untuk bab terbaca; unlock_prompt hanya untuk bab terkunci.
export async function recordReadingEvent(
  readerId: string,
  chapterId: string,
  type: ReadingEventType,
): Promise<WriteResult> {
  try {
    const target = await chapterAccessForReader(readerId, chapterId);
    if (!target) return { success: false, error: "CHAPTER_NOT_FOUND" };
    const locked = target.access === "locked";
    if (locked !== (type === "unlock_prompt")) return { success: false, error: "EVENT_NOT_ALLOWED" };
    await db.insert(readingEvents).values({ readerId, novelId: target.novelId, chapterId, type });
    return { success: true };
  } catch (error) {
    console.error("[data/chapters.recordReadingEvent]", error);
    return { success: false, error: "Event gagal dicatat" };
  }
}
