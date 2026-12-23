import { ChartNoAxesColumn } from "lucide-react";
import Link from "next/link";

import { ChapterFunnel } from "@/components/dashboard/ChapterFunnel";
import { NovelSelect } from "@/components/dashboard/NovelSelect";
import { ReloadButton } from "@/components/reader/ReloadButton";
import { buttonVariants } from "@/components/ui/button";
import { getChapterFunnel, getNovelOptions, getSummaryStats } from "@/lib/data/stats";
import { resolveDateRange } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";
import { cn, formatNumber, formatRupiah } from "@/lib/utils";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

function StatCard({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-card py-4.5 pr-4 pl-4.5">
      <p className="text-text-secondary">{label}</p>
      <p className="text-[21px] leading-[30px] font-semibold tracking-[-0.01em] tabular-nums dash:text-[28px] dash:leading-9">{value}</p>
      {children}
    </div>
  );
}

function EmptyFunnel({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
      <ChartNoAxesColumn aria-hidden="true" strokeWidth={1.8} className="size-10 text-primary" />
      <h3 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">{title}</h3>
      <p className="mb-3 max-w-[20em] text-base leading-6 text-balance text-text-secondary">{text}</p>
      <Link href={href} className={cn(buttonVariants({ variant: "outline" }), "hover:bg-accent")}>
        {cta}
      </Link>
    </div>
  );
}

// Isi Ringkasan: kartu angka (rentang tanggal) + funnel per bab satu novel. Referensi: canvas → DashRingkasan, DashRingkasanHP.
export async function SummaryContent({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const range = resolveDateRange({ rentang: first(params.rentang), dari: first(params.dari), sampai: first(params.sampai) });
  const [stats, novels] = await Promise.all([getSummaryStats(range), getNovelOptions()]);

  if (!stats.success || !novels.success) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-center">
        <h2 className="text-xl leading-7 font-semibold">Ringkasan gagal dimuat</h2>
        <p className="mb-3 text-base text-text-secondary">Ada gangguan di server. Coba muat ulang sebentar lagi.</p>
        <ReloadButton label="Muat ulang" />
      </div>
    );
  }

  const requested = first(params.novel);
  // Default: novel pertama (abjad) yang sudah punya bab terbit
  const novel =
    novels.data.find((item) => item.id === requested) ??
    novels.data.find((item) => item.publishedChapters > 0) ??
    novels.data[0] ??
    null;
  const funnel = novel ? await getChapterFunnel(novel.id, range) : null;

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-4">
        <StatCard label="Bab dibuka" value={formatNumber(stats.data.chaptersUnlocked)} />
        <StatCard label="Koin terpakai" value={formatNumber(stats.data.coinsSpent)} />
        <StatCard label="Pengisian" value={formatRupiah(stats.data.topupIdr)} />
        <StatCard label="Komentar menunggu" value={formatNumber(stats.data.pendingComments)}>
          <Link
            href="/dashboard/komentar"
            className="self-start rounded-sm text-[13px] leading-4.5 font-semibold text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Periksa sekarang
          </Link>
        </StatCard>
      </div>

      <section className="flex flex-col gap-5 rounded-xl border border-border bg-card px-4 pt-5 pb-3 dash:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg leading-[26px] font-semibold">Perjalanan pembaca per bab</h2>
          {novel && <NovelSelect novels={novels.data} value={novel.id} />}
        </div>
        {!novel ? (
          <EmptyFunnel
            title="Belum ada novel"
            text="Angkanya muncul setelah novel pertama terbit dan mulai dibaca."
            href="/dashboard/novel"
            cta="Tambah novel"
          />
        ) : !funnel?.success ? (
          <p className="py-6 text-center text-text-secondary">Data perjalanan pembaca gagal dimuat.</p>
        ) : funnel.data.length === 0 ? (
          <EmptyFunnel
            title="Belum ada data untuk novel ini"
            text="Angkanya muncul setelah bab pertama terbit dan mulai dibaca."
            href={`/dashboard/novel/${novel.id}/bab`}
            cta="Tulis bab pertama"
          />
        ) : (
          <ChapterFunnel rows={funnel.data} />
        )}
      </section>
    </>
  );
}

