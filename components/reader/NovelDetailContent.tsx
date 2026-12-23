import { BookOpen } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AgeBadge } from "@/components/reader/AgeBadge";
import { ChapterList } from "@/components/reader/ChapterList";
import { CommentList } from "@/components/reader/CommentList";
import { CostSummary } from "@/components/reader/CostSummary";
import { NovelCover } from "@/components/reader/NovelCover";
import { ReloadButton } from "@/components/reader/ReloadButton";
import { SaveButton } from "@/components/reader/SaveButton";
import { StatusBadge } from "@/components/reader/StatusBadge";
import { SynopsisText } from "@/components/reader/SynopsisText";
import { buttonVariants } from "@/components/ui/button";
import { getNovelDetail, type ChapterListItem } from "@/lib/data/catalog";
import { getBalance, hasClaimedDailyBonus } from "@/lib/data/coins";
import { getCommentPreview } from "@/lib/data/comments";
import { getAppSettings } from "@/lib/data/settings";
import { remainingCost } from "@/lib/pricing";
import { getReader } from "@/lib/session";
import { cn, formatNumber } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
};

// Keterangan bab gratis di bawah tombol Baca, mis. "Bab 1 dan 2 gratis, tanpa koin."
function freeChaptersNote(chapters: ChapterListItem[]): string | null {
  const free = chapters.filter((chapter) => chapter.price === 0).map((chapter) => chapter.no);
  if (free.length === 0) return null;
  if (free.length === chapters.length) return "Semua bab gratis, tanpa koin.";
  const contiguousFromFirst = free.every((no, index) => no === chapters[index]?.no);
  if (!contiguousFromFirst) return `${free.length} bab gratis, tanpa koin.`;
  if (free.length === 1) return `Bab ${free[0]} gratis, tanpa koin.`;
  if (free.length === 2) return `Bab ${free[0]} dan ${free[1]} gratis, tanpa koin.`;
  return `Bab ${free[0]}–${free[free.length - 1]} gratis, tanpa koin.`;
}

// Halaman detail novel. Referensi: canvas → DetailNovel (belum mulai), DetailLanjut (ada progress),
// DetailSegera (belum ada bab terbit). Komentar menyusul di feature 12.
export async function NovelDetailContent({ params }: Props) {
  const { slug } = await params;
  const reader = await getReader();
  const [result, settingsResult] = await Promise.all([getNovelDetail(slug, reader?.id ?? null), getAppSettings()]);

  if (!result.success || !settingsResult.success) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-12 text-center">
        <h1 className="text-xl leading-7 font-semibold">Novel gagal dimuat</h1>
        <p className="mb-3 text-base leading-6 text-text-secondary">Ada gangguan di server kami. Coba muat ulang sebentar lagi.</p>
        <ReloadButton label="Muat ulang" />
      </div>
    );
  }
  const novel = result.data;
  if (!novel) notFound();

  const { chapters } = novel;
  const hasChapters = chapters.length > 0;
  const lastRead = chapters.find((chapter) => chapter.id === novel.lastReadChapterId) ?? null;
  const startChapter = lastRead ?? chapters[0];
  // Saldo & bonus harian hanya dibutuhkan sheet buka bab (ada bab terkunci)
  const settings = settingsResult.data;
  const hasLocked = remainingCost(chapters).lockedCount > 0;
  const [balanceResult, bonusClaimed, commentsResult] = await Promise.all([
    reader && hasLocked ? getBalance(reader.id) : Promise.resolve({ success: true as const, data: 0 }),
    reader && hasLocked ? hasClaimedDailyBonus(reader.id) : Promise.resolve(false),
    getCommentPreview(novel.id),
  ]);
  const meta = [
    novel.genreName,
    hasChapters ? `${chapters.length} bab` : "Belum ada bab",
    novel.wordCount > 0 ? `${formatNumber(novel.wordCount)} kata` : null,
  ].filter(Boolean);

  return (
    <>
      <div className="flex justify-center border-b-8 border-secondary bg-surface-secondary px-4 pt-2">
        <NovelCover
          title={novel.title}
          coverPath={novel.coverPath}
          size="hero"
          label={`Sampul ${novel.title}`}
          className="w-43 rounded-b-none shadow-cover-hero"
        />
      </div>

      <main className="flex flex-1 flex-col gap-8 px-4 pt-6 pb-8">
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5">
              {novel.ageRating === "adult" && <AgeBadge variant="outline" />}
              <StatusBadge status={novel.status} />
            </div>
            <h1 className="font-serif text-[26px] leading-[34px] font-semibold text-balance">{novel.title}</h1>
            <p className="text-sm leading-5 text-text-secondary">{meta.join(" · ")}</p>
          </div>

          <div className="flex flex-col gap-2">
            {startChapter ? (
              <>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/baca/${novel.slug}/${startChapter.no}`}
                    className={cn(buttonVariants(), "flex-1 hover:bg-primary-hover")}
                  >
                    {lastRead ? `Lanjut baca bab ${lastRead.no}` : `Baca bab ${startChapter.no}`}
                  </Link>
                  <SaveButton novelId={novel.id} initialSaved={novel.saved} hasSession={reader !== null} variant="compact" />
                </div>
                {(lastRead || freeChaptersNote(chapters)) && (
                  <p className="text-sm leading-5 text-pretty text-text-secondary">
                    {lastRead ? `Terakhir kamu sampai di ${lastRead.title}.` : freeChaptersNote(chapters)}
                  </p>
                )}
              </>
            ) : (
              <>
                <SaveButton novelId={novel.id} initialSaved={novel.saved} hasSession={reader !== null} variant="primary" />
                <p className="text-sm leading-5 text-pretty text-text-secondary">
                  Simpan sekarang supaya mudah kamu temukan lagi saat terbit.
                </p>
              </>
            )}
          </div>
        </section>

        {(novel.synopsis || novel.tags.length > 0) && (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl leading-7 font-semibold">Sinopsis</h2>
            {novel.synopsis && <SynopsisText text={novel.synopsis} />}
            {novel.tags.length > 0 && (
              <ul aria-label="Tag" className="mt-1 flex flex-wrap gap-2">
                {novel.tags.map((tag) => (
                  <li
                    key={tag}
                    className="inline-flex h-7 items-center rounded-sm bg-muted px-2 text-[13px] leading-4 font-medium text-text-secondary"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <CostSummary
          novelId={novel.id}
          novelTitle={novel.title}
          chapters={chapters}
          discountPercent={settings.bundle_discount_percent}
          rupiahRate={novel.rupiahRate}
          balance={balanceResult.success ? balanceResult.data : 0}
          dailyBonus={{ coins: settings.daily_bonus_coins, available: settings.daily_bonus_coins > 0 && !bonusClaimed }}
        />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl leading-7 font-semibold">Daftar bab</h2>
          {hasChapters ? (
            <ChapterList
              novelSlug={novel.slug}
              chapters={chapters}
              lastReadChapterId={novel.lastReadChapterId}
              rupiahRate={novel.rupiahRate}
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 rounded-xl bg-surface-secondary px-6 py-7 text-center">
              <BookOpen aria-hidden="true" strokeWidth={1.8} className="size-8 text-primary" />
              <p className="mt-1 font-semibold">Bab pertama sedang disiapkan</p>
              <p className="text-sm leading-5.5 text-balance text-text-secondary">
                Begitu terbit, daftar bab dan harganya muncul di sini.
              </p>
            </div>
          )}
        </section>

        {/* Komentar disetujui terbaru; menulis & melihat semua di halaman komentar */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xl leading-7 font-semibold">
            {commentsResult.success ? `Komentar (${commentsResult.data.approvedCount})` : "Komentar"}
          </h2>
          {commentsResult.success && commentsResult.data.latest.length > 0 ? (
            <CommentList approved={commentsResult.data.latest} variant="preview" />
          ) : (
            <p className="text-text-secondary">
              {commentsResult.success ? "Belum ada komentar. Jadilah yang pertama." : "Komentar gagal dimuat."}
            </p>
          )}
          <Link
            href={`/novel/${novel.slug}/komentar`}
            className={cn(buttonVariants({ variant: "outline" }), "w-full hover:bg-accent")}
          >
            Tulis komentar
          </Link>
        </section>
      </main>
    </>
  );
}
