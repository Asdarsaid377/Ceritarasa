import { notFound } from "next/navigation";
import { z } from "zod";

import { ChapterEditor } from "@/components/dashboard/ChapterEditor";
import {
  CHAPTER_BODY_MAX,
  CHAPTER_NO_MAX,
  CHAPTER_PRICE_MAX,
  CHAPTER_TITLE_MAX,
  getChapterForEditor,
} from "@/lib/data/chapters";
import { getRupiahRate } from "@/lib/data/coins";
import { requireAdmin } from "@/lib/session";

type Props = {
  params: Promise<{ id: string; babId?: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const LIMITS = { no: CHAPTER_NO_MAX, title: CHAPTER_TITLE_MAX, body: CHAPTER_BODY_MAX, price: CHAPTER_PRICE_MAX };
const KNOWN_NOTICES = new Set(["Draf tersimpan.", "Perubahan tersimpan."]);

// Data editor bab (server). Tanpa babId = bab baru. Referensi: canvas → DashEditor.
export async function ChapterEditorContent({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ id, babId }, query] = await Promise.all([params, searchParams]);
  const uuid = z.uuid();
  if (!uuid.safeParse(id).success || (babId !== undefined && !uuid.safeParse(babId).success)) notFound();
  const [result, rate] = await Promise.all([getChapterForEditor(id, babId ?? null), getRupiahRate()]);
  if (!result.success) {
    return (
      <p role="alert" className="rounded-xl border border-border bg-card px-6 py-10 text-center text-text-secondary">
        Bab gagal dimuat. Muat ulang halaman.
      </p>
    );
  }
  if (!result.data) notFound();
  // Kabar hanya dari daftar yang dikenal — teks dari URL tidak ditampilkan mentah
  const kabar = typeof query.kabar === "string" ? query.kabar : null;
  const notice = kabar && (KNOWN_NOTICES.has(kabar) || /^Bab \d{1,4} sudah terbit\.$/.test(kabar)) ? kabar : null;
  const { novel, chapter } = result.data;
  return <ChapterEditor key={chapter.id ?? "baru"} novel={novel} chapter={chapter} rate={rate} limits={LIMITS} initialNotice={notice} />;
}
