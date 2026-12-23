import { Lock } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChapterUnlock } from "@/components/reader/ChapterUnlock";
import { ReadingRoom, UnlockNoticeBanner } from "@/components/reader/ReadingRoom";
import { ReloadButton } from "@/components/reader/ReloadButton";
import { buttonVariants } from "@/components/ui/button";
import { getChapterForReader, getLockedSummary, type NeighborChapter } from "@/lib/data/chapters";
import { getBalance, getRupiahRate, hasClaimedDailyBonus } from "@/lib/data/coins";
import { getAppSettings } from "@/lib/data/settings";
import { bundleOffer, coinsToRupiah, type RupiahRange } from "@/lib/pricing";
import { parseReadingPrefs, READING_PREFS_COOKIE } from "@/lib/reading-prefs";
import { getReader } from "@/lib/session";
import { cn, formatCoins, formatRupiahRange } from "@/lib/utils";

type Props = {
  params: Promise<{ novelSlug: string; no: string }>;
};

// Teks polos: paragraf dipisah baris kosong
function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

// Kalimat pertama untuk pratinjau di sheet Tampilan baca
function firstSentence(paragraphs: string[]): string {
  const first = paragraphs[0] ?? "";
  const sentence = first.match(/^.+?[.!?…](?=\s|$)/)?.[0] ?? first;
  return sentence.length > 140 ? `${sentence.slice(0, 137).trimEnd()}…` : sentence;
}

function priceLabel(coins: number, rate: RupiahRange | null): string {
  return rate ? `${formatCoins(coins)} · ${formatRupiahRange(coinsToRupiah(coins, rate))}` : formatCoins(coins);
}

function neighborInfo(chapter: NeighborChapter, rate: RupiahRange | null): string {
  if (chapter.access === "free") return "Gratis";
  if (chapter.access === "unlocked") return "Sudah terbuka";
  return `Terkunci · ${priceLabel(chapter.price, rate)}`;
}

// Tombol di permukaan tema baca: warna dari token reader-*, hover ditambahkan karena ini <a>
const outlineLink = cn(
  buttonVariants({ variant: "outline" }),
  "flex-1 border-reader-edge bg-transparent px-2.5 text-reader-fg hover:bg-reader-fg/10",
);
const solidLink = cn(buttonVariants(), "flex-1 bg-reader-fg px-2.5 text-reader-bg hover:bg-reader-fg/90");

// Ruang baca satu bab. Isi bab hanya datang dari getChapterForReader (gate): bab terkunci hanya
// membawa cuplikan. Referensi: canvas → BacaTerang/BacaKrem/BacaGelap (terbaca), BabTerkunci (terkunci).
export async function ReadingContent({ params }: Props) {
  const { novelSlug, no: noParam } = await params;
  const no = Number(noParam);
  if (!Number.isInteger(no) || no < 1 || String(no) !== noParam) notFound();

  const reader = await getReader();
  const [result, settingsResult, rupiahRate, cookieStore] = await Promise.all([
    getChapterForReader(reader?.id ?? null, novelSlug, no),
    getAppSettings(),
    getRupiahRate(),
    cookies(),
  ]);

  if (!result.success) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-12 text-center">
        <h1 className="text-xl leading-7 font-semibold">Bab gagal dimuat</h1>
        <p className="mb-3 text-base leading-6 text-text-secondary">Ada gangguan di server kami. Coba muat ulang sebentar lagi.</p>
        <ReloadButton label="Muat ulang" />
      </div>
    );
  }
  const data = result.data;
  if (!data) notFound();

  const { novel, chapter, prev, next } = data;
  const paragraphs = splitParagraphs(data.locked ? data.excerpt : data.body);
  const novelHref = `/novel/${novel.slug}`;
  const chapterHref = (target: { no: number }) => `/baca/${novel.slug}/${target.no}`;
  const disclaimer = settingsResult.success ? settingsResult.data.chapter_disclaimer : "";

  // Bab terkunci: saldo, penawaran bundel (semua bab sisa), dan status bonus harian untuk sheet buka bab
  let balance = 0;
  let bundle: { novelId: string; count: number; fullCoins: number; coins: number; discountPercent: number } | null = null;
  let bonusAvailable = false;
  const settings = settingsResult.success ? settingsResult.data : null;
  if (data.locked) {
    const [balanceResult, locked, bonusClaimed] = await Promise.all([
      reader ? getBalance(reader.id) : Promise.resolve({ success: true as const, data: 0 }),
      getLockedSummary(reader?.id ?? null, novel.id),
      reader ? hasClaimedDailyBonus(reader.id) : Promise.resolve(false),
    ]);
    balance = balanceResult.success ? balanceResult.data : 0;
    const discountPercent = settings?.bundle_discount_percent ?? 0;
    const offer = locked ? bundleOffer(locked.count, locked.coins, discountPercent) : null;
    if (locked && offer !== null) {
      bundle = { novelId: novel.id, count: locked.count, fullCoins: locked.coins, coins: offer, discountPercent };
    }
    bonusAvailable = (settings?.daily_bonus_coins ?? 0) > 0 && !bonusClaimed;
  }

  return (
    <ReadingRoom
      chapterId={chapter.id}
      readable={!data.locked}
      hasSession={reader !== null}
      initialPrefs={parseReadingPrefs(cookieStore.get(READING_PREFS_COOKIE)?.value)}
      initialPosition={data.locked ? 0 : data.position}
      novelTitle={novel.title}
      novelHref={novelHref}
      subtitle={`Bab ${chapter.no} · ${chapter.title}`}
      preview={firstSentence(paragraphs)}
    >
      <main className="relative flex flex-1 flex-col px-5.5 pt-7 pb-9">
        {!data.locked && <UnlockNoticeBanner chapterId={chapter.id} />}
        <article
          data-chapter-text
          className="flex flex-col gap-[1em] font-serif text-(length:--reader-font-size) leading-[1.75]"
        >
          <div>
            <p className="font-sans text-sm leading-5 font-medium opacity-80">Bab {chapter.no}</p>
            <h1 className="mt-1 font-serif text-[26px] leading-[34px] font-semibold text-balance">{chapter.title}</h1>
          </div>
          {data.locked ? (
            <div className="flex flex-col gap-[1em] [mask-image:linear-gradient(to_bottom,black_25%,transparent_98%)]">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line text-pretty">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : (
            paragraphs.map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line text-pretty">
                {paragraph}
              </p>
            ))
          )}
        </article>

        {data.locked ? (
          <>
            <section
              aria-label="Bab terkunci"
              className="mt-3 flex flex-col gap-4 rounded-xl p-5 ring-1 ring-reader-edge ring-inset"
            >
              <div className="flex items-start gap-3">
                <Lock aria-hidden="true" strokeWidth={1.8} className="mt-px size-5.5 flex-none" />
                <div className="min-w-0">
                  <h2 className="text-base leading-6 font-semibold">Bab {chapter.no} terkunci</h2>
                  <p className="leading-6">{priceLabel(chapter.price, rupiahRate)}</p>
                  <p className="mt-1 text-sm leading-5 opacity-80">Saldo kamu {formatCoins(balance)}</p>
                </div>
              </div>
              <ChapterUnlock
                novelTitle={novel.title}
                chapter={chapter}
                bundle={bundle}
                balance={balance}
                rupiahRate={rupiahRate}
                dailyBonus={{ coins: settings?.daily_bonus_coins ?? 0, available: bonusAvailable }}
              />
              <p className="text-[13px] leading-5 text-pretty opacity-80">
                Sekali dibuka, bab ini bisa kamu baca ulang kapan saja.
              </p>
            </section>
            <Link
              href={prev ? chapterHref(prev) : novelHref}
              className={cn(buttonVariants({ variant: "ghost" }), "mt-3 self-center text-reader-fg hover:bg-reader-fg/10")}
            >
              {prev ? `Kembali ke bab ${prev.no}` : "Kembali ke halaman novel"}
            </Link>
          </>
        ) : (
          <footer className="mt-4 flex flex-col gap-6">
            {disclaimer && (
              <p className="border-t border-reader-line pt-5 text-[13px] leading-5 text-pretty opacity-80">{disclaimer}</p>
            )}
            <div className="flex flex-col gap-3">
              <p className="text-sm leading-5 text-pretty">
                {next ? (
                  <>
                    <strong className="font-semibold">
                      Bab {next.no}: {next.title}
                    </strong>
                    <br />
                    <span className="opacity-80">{neighborInfo(next, rupiahRate)}</span>
                  </>
                ) : (
                  <span className="opacity-80">Ini bab terakhir yang sudah terbit.</span>
                )}
              </p>
              <div className="flex gap-3">
                {prev && (
                  <Link href={chapterHref(prev)} className={outlineLink}>
                    Bab sebelumnya
                  </Link>
                )}
                <Link href={next ? chapterHref(next) : novelHref} className={solidLink}>
                  {next ? "Bab berikutnya" : "Ke halaman novel"}
                </Link>
              </div>
            </div>
          </footer>
        )}
      </main>
    </ReadingRoom>
  );
}
