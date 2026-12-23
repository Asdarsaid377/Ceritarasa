import "server-only";

import { and, count, desc, eq } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { comments, novels } from "@/db/schema";

// Batas panjang komentar dari pembaca (form & Server Action). Database mengizinkan isi s.d. 2000 karakter.
export const COMMENT_NAME_MAX = 40;
export const COMMENT_BODY_MAX = 500;

export type CommentItem = {
  id: string;
  authorName: string;
  body: string;
  createdAt: Date;
};

export type NovelComments = {
  novel: { id: string; slug: string; title: string };
  approvedCount: number;
  approved: CommentItem[];
  // Komentar pembaca ini yang belum disetujui — hanya dia yang melihatnya
  ownPending: CommentItem[];
  // Nama terakhir yang dipakai pembaca ini, untuk mengisi ulang form
  lastAuthorName: string | null;
};

export type CommentPreview = { approvedCount: number; latest: CommentItem[] };

type Result<T> = { success: true; data: T } | { success: false; error: string };

const itemColumns = {
  id: comments.id,
  authorName: comments.authorName,
  body: comments.body,
  createdAt: comments.createdAt,
};

// Batas tampilan halaman komentar (moderasi menjaga jumlahnya wajar; paginasi bila kelak dibutuhkan)
const PAGE_LIMIT = 100;

// Halaman komentar novel: hanya `approved` untuk umum + komentar `pending` milik pembaca ini sendiri.
// Komentar `hidden` tidak pernah dikirim. readerId wajib dari sesi.
export async function getNovelComments(novelSlug: string, readerId: string | null): Promise<Result<NovelComments | null>> {
  await connection();
  try {
    const [novel] = await db
      .select({ id: novels.id, slug: novels.slug, title: novels.title })
      .from(novels)
      .where(and(eq(novels.slug, novelSlug), eq(novels.visible, true)))
      .limit(1);
    if (!novel) return { success: true, data: null };

    const approvedOfNovel = and(eq(comments.novelId, novel.id), eq(comments.state, "approved"));
    const [[countRow], approved, ownPending, [lastOwn]] = await Promise.all([
      db.select({ total: count() }).from(comments).where(approvedOfNovel),
      db.select(itemColumns).from(comments).where(approvedOfNovel).orderBy(desc(comments.createdAt)).limit(PAGE_LIMIT),
      readerId
        ? db
            .select(itemColumns)
            .from(comments)
            .where(and(eq(comments.novelId, novel.id), eq(comments.readerId, readerId), eq(comments.state, "pending")))
            .orderBy(desc(comments.createdAt))
        : Promise.resolve([]),
      readerId
        ? db
            .select({ authorName: comments.authorName })
            .from(comments)
            .where(eq(comments.readerId, readerId))
            .orderBy(desc(comments.createdAt))
            .limit(1)
        : Promise.resolve([]),
    ]);
    return {
      success: true,
      data: {
        novel,
        approvedCount: countRow?.total ?? 0,
        approved,
        ownPending,
        lastAuthorName: lastOwn?.authorName ?? null,
      },
    };
  } catch (error) {
    console.error("[data/comments.getNovelComments]", error);
    return { success: false, error: "Komentar gagal dimuat" };
  }
}

// Cuplikan di halaman detail: jumlah + N komentar disetujui terbaru
export async function getCommentPreview(novelId: string, limit = 2): Promise<Result<CommentPreview>> {
  try {
    const approvedOfNovel = and(eq(comments.novelId, novelId), eq(comments.state, "approved"));
    const [[countRow], latest] = await Promise.all([
      db.select({ total: count() }).from(comments).where(approvedOfNovel),
      db.select(itemColumns).from(comments).where(approvedOfNovel).orderBy(desc(comments.createdAt)).limit(limit),
    ]);
    return { success: true, data: { approvedCount: countRow?.total ?? 0, latest } };
  } catch (error) {
    console.error("[data/comments.getCommentPreview]", error);
    return { success: false, error: "Komentar gagal dimuat" };
  }
}

// Komentar baru selalu `pending` — tampil untuk umum setelah disetujui owner (feature 19).
export async function createComment(
  readerId: string,
  novelId: string,
  authorName: string,
  body: string,
): Promise<Result<{ id: string }>> {
  try {
    const [novel] = await db
      .select({ id: novels.id })
      .from(novels)
      .where(and(eq(novels.id, novelId), eq(novels.visible, true)))
      .limit(1);
    if (!novel) return { success: false, error: "NOVEL_NOT_FOUND" };
    const [row] = await db
      .insert(comments)
      .values({ novelId, readerId, authorName, body, state: "pending" })
      .returning({ id: comments.id });
    return { success: true, data: { id: row.id } };
  } catch (error) {
    console.error("[data/comments.createComment]", error);
    return { success: false, error: "Komentar gagal dikirim" };
  }
}
