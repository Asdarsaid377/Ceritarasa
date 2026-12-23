import "server-only";

import { and, asc, desc, eq, gt, inArray, isNull, lt, sql } from "drizzle-orm";
import { connection } from "next/server";

import { db, pgErrorCode } from "@/db";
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

// ─── Dashboard (feature 15). Pemanggil wajib sudah lolos requireAdmin(). ────────────────────────────

export const CHAPTER_NO_MAX = 9999;
export const CHAPTER_TITLE_MAX = 120;
export const CHAPTER_BODY_MAX = 100_000;
export const CHAPTER_PRICE_MAX = 9999;

// Jumlah kata dihitung di PostgreSQL (body tidak perlu dikirim ke aplikasi). Sama dengan countWords() di lib/utils.
const wordsOf = (body: typeof chapters.body) =>
  sql<number>`(select count(*) from unnest(regexp_split_to_array(${body}, '\\s+')) as w where w <> '')::int`;

export type AdminChapterRow = {
  id: string;
  no: number;
  title: string;
  price: number;
  state: (typeof chapters.$inferSelect)["state"];
  publishedAt: Date | null;
  words: number;
};

export type AdminNovelChapters = {
  novel: { id: string; title: string; wordCount: number };
  chapters: AdminChapterRow[];
};

// Daftar bab satu novel (semua status) untuk dashboard. null = novel tidak ada.
export async function getAdminChapters(novelId: string): Promise<{ success: true; data: AdminNovelChapters | null } | { success: false; error: string }> {
  await connection();
  try {
    const [novel] = await db
      .select({ id: novels.id, title: novels.title, wordCount: novels.wordCount })
      .from(novels)
      .where(eq(novels.id, novelId));
    if (!novel) return { success: true, data: null };
    const rows = await db
      .select({
        id: chapters.id,
        no: chapters.no,
        title: chapters.title,
        price: chapters.price,
        state: chapters.state,
        publishedAt: chapters.publishedAt,
        words: wordsOf(chapters.body),
      })
      .from(chapters)
      .where(eq(chapters.novelId, novelId))
      .orderBy(asc(chapters.no));
    return { success: true, data: { novel, chapters: rows } };
  } catch (error) {
    console.error("[data/chapters.getAdminChapters]", error);
    return { success: false, error: "Daftar bab gagal dimuat" };
  }
}

export type ChapterDraft = {
  id: string | null;
  no: number;
  title: string;
  body: string;
  price: number;
  state: (typeof chapters.$inferSelect)["state"];
  // Bab yang sudah dibuka pembaca tidak bisa dihapus
  hasUnlocks: boolean;
};

export type ChapterEditorData = { novel: { id: string; title: string }; chapter: ChapterDraft };

// Data editor bab. chapterId null = bab baru (nomor = nomor terakhir + 1). null = novel/bab tidak ada.
export async function getChapterForEditor(
  novelId: string,
  chapterId: string | null,
): Promise<{ success: true; data: ChapterEditorData | null } | { success: false; error: string }> {
  await connection();
  try {
    const [novel] = await db.select({ id: novels.id, title: novels.title }).from(novels).where(eq(novels.id, novelId));
    if (!novel) return { success: true, data: null };
    if (chapterId === null) {
      const [{ maxNo }] = await db
        .select({ maxNo: sql<number>`coalesce(max(${chapters.no}), 0)::int` })
        .from(chapters)
        .where(eq(chapters.novelId, novelId));
      return {
        success: true,
        data: { novel, chapter: { id: null, no: maxNo + 1, title: "", body: "", price: 0, state: "draft", hasUnlocks: false } },
      };
    }
    const [chapter] = await db
      .select({
        id: chapters.id,
        no: chapters.no,
        title: chapters.title,
        body: chapters.body,
        price: chapters.price,
        state: chapters.state,
        hasUnlocks: sql<boolean>`exists (select 1 from ${unlocks} where ${unlocks.chapterId} = ${chapters.id})`,
      })
      .from(chapters)
      .where(and(eq(chapters.id, chapterId), eq(chapters.novelId, novelId)));
    if (!chapter) return { success: true, data: null };
    return { success: true, data: { novel, chapter } };
  } catch (error) {
    console.error("[data/chapters.getChapterForEditor]", error);
    return { success: false, error: "Bab gagal dimuat" };
  }
}

export type ChapterInput = { no: number; title: string; body: string; price: number; publish: boolean };
export type ChapterWriteError = "NOT_FOUND" | "NO_TAKEN" | "ALREADY_PUBLISHED" | "UNKNOWN";

// Hitung ulang novels.word_count = jumlah kata semua bab terbit. Dipanggil di dalam transaksi yang mengubah bab.
async function recomputeWordCount(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], novelId: string): Promise<void> {
  await tx
    .update(novels)
    .set({
      wordCount: sql`(select coalesce(sum(${wordsOf(chapters.body)}), 0)::int from ${chapters} where ${chapters.novelId} = ${novelId} and ${chapters.state} = 'published')`,
    })
    .where(eq(novels.id, novelId));
}

// Simpan bab (baru atau ubah). publish = true → terbit (published_at diisi sekali, saat pertama terbit).
// Bab terbit tidak bisa dikembalikan ke draf: pembaca yang sudah membayar harus tetap bisa membacanya.
// Harga baru hanya berlaku untuk pembukaan berikutnya — unlocks (price_paid) tidak disentuh.
export async function saveChapter(
  novelId: string,
  chapterId: string | null,
  input: ChapterInput,
): Promise<{ success: true; id: string; published: boolean } | { success: false; error: ChapterWriteError }> {
  try {
    return await db.transaction(async (tx) => {
      // Kunci baris novel: penyimpanan bab paralel tidak saling menimpa word_count
      const [novel] = await tx.select({ id: novels.id }).from(novels).where(eq(novels.id, novelId)).for("update");
      if (!novel) return { success: false, error: "NOT_FOUND" } as const;
      const values = { no: input.no, title: input.title, body: input.body, price: input.price };
      let id: string;
      let published: boolean;
      if (chapterId === null) {
        published = input.publish;
        const [row] = await tx
          .insert(chapters)
          .values({ ...values, novelId, state: published ? "published" : "draft", publishedAt: published ? new Date() : null })
          .returning({ id: chapters.id });
        id = row.id;
      } else {
        const [current] = await tx
          .select({ state: chapters.state, publishedAt: chapters.publishedAt })
          .from(chapters)
          .where(and(eq(chapters.id, chapterId), eq(chapters.novelId, novelId)))
          .for("update");
        if (!current) return { success: false, error: "NOT_FOUND" } as const;
        if (current.state === "published" && !input.publish) return { success: false, error: "ALREADY_PUBLISHED" } as const;
        published = input.publish;
        await tx
          .update(chapters)
          .set({
            ...values,
            state: published ? "published" : "draft",
            publishedAt: published ? (current.publishedAt ?? new Date()) : null,
          })
          .where(eq(chapters.id, chapterId));
        id = chapterId;
      }
      await recomputeWordCount(tx, novelId);
      return { success: true, id, published } as const;
    });
  } catch (error) {
    if (pgErrorCode(error) === "23505") return { success: false, error: "NO_TAKEN" };
    console.error("[data/chapters.saveChapter]", error);
    return { success: false, error: "UNKNOWN" };
  }
}

export type DeleteChapterError = "NOT_FOUND" | "HAS_UNLOCKS" | "UNKNOWN";

// Hapus bab. Ditolak bila sudah dibuka pembaca (unlocks wajib tetap ada; FK RESTRICT sebagai cadangan).
export async function deleteChapter(
  novelId: string,
  chapterId: string,
): Promise<{ success: true } | { success: false; error: DeleteChapterError }> {
  try {
    return await db.transaction(async (tx) => {
      const [novel] = await tx.select({ id: novels.id }).from(novels).where(eq(novels.id, novelId)).for("update");
      if (!novel) return { success: false, error: "NOT_FOUND" } as const;
      const [{ unlocked }] = await tx
        .select({ unlocked: sql<number>`count(*)::int` })
        .from(unlocks)
        .where(eq(unlocks.chapterId, chapterId));
      if (unlocked > 0) return { success: false, error: "HAS_UNLOCKS" } as const;
      const deleted = await tx
        .delete(chapters)
        .where(and(eq(chapters.id, chapterId), eq(chapters.novelId, novelId)))
        .returning({ id: chapters.id });
      if (deleted.length === 0) return { success: false, error: "NOT_FOUND" } as const;
      await recomputeWordCount(tx, novelId);
      return { success: true } as const;
    });
  } catch (error) {
    if (pgErrorCode(error) === "23503") return { success: false, error: "HAS_UNLOCKS" };
    console.error("[data/chapters.deleteChapter]", error);
    return { success: false, error: "UNKNOWN" };
  }
}
