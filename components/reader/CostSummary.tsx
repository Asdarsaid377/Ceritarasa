import { bundlePrice, coinsToRupiah, remainingCost, type RupiahRange } from "@/lib/pricing";
import type { ChapterListItem } from "@/lib/data/catalog";
import { formatCoins, formatRupiahRange } from "@/lib/utils";

type Props = {
  chapters: ChapterListItem[];
  discountPercent: number;
  rupiahRate: RupiahRange | null;
};

// Ringkasan biaya sisa cerita: bab berbayar yang belum dibuka + harga bundel.
// Tombol "Buka N bab sekaligus" menyusul di feature 10 (transaksi buka bab).
// Referensi: canvas → DetailNovel, DetailLanjut (section "Biaya sisa cerita").
export function CostSummary({ chapters, discountPercent, rupiahRate }: Props) {
  const { lockedCount, coins } = remainingCost(chapters);
  if (lockedCount === 0) return null;

  // Bundel hanya berarti untuk 2 bab atau lebih, dan bila diskon diaktifkan dari Pengaturan
  const bundle = lockedCount >= 2 && discountPercent > 0 ? bundlePrice(coins, discountPercent) : null;

  return (
    <section
      aria-label="Biaya sisa cerita"
      className="flex flex-col gap-3.5 rounded-xl border border-border bg-card p-4"
    >
      <div>
        <p className="font-semibold">
          {lockedCount} bab terkunci · {formatCoins(coins)}
        </p>
        {rupiahRate && (
          <p className="text-sm leading-5 text-text-secondary">{formatRupiahRange(coinsToRupiah(coins, rupiahRate))}</p>
        )}
      </div>
      {bundle !== null && (
        <div className="border-t border-border pt-3.5">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
            Bundel {formatCoins(bundle)}
            <span className="inline-flex h-6 items-center rounded-sm bg-success-soft px-2 text-xs leading-4 font-semibold text-success">
              Hemat {discountPercent}%
            </span>
          </p>
          {rupiahRate && (
            <p className="text-sm leading-5 text-text-secondary">
              {formatRupiahRange(coinsToRupiah(bundle, rupiahRate))}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
