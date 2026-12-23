"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { UnlockSheet, type DailyBonusStatus } from "@/components/reader/UnlockSheet";
import { Button } from "@/components/ui/button";
import type { ChapterListItem } from "@/lib/data/catalog";
import { bundleOffer, coinsToRupiah, remainingCost, type RupiahRange } from "@/lib/pricing";
import { formatCoins, formatRupiahRange } from "@/lib/utils";

type Props = {
  novelId: string;
  novelTitle: string;
  chapters: ChapterListItem[];
  discountPercent: number;
  rupiahRate: RupiahRange | null;
  balance: number;
  dailyBonus: DailyBonusStatus;
};

// Ringkasan biaya sisa cerita: bab berbayar yang belum dibuka + harga bundel, dengan tombol
// "Buka N bab sekaligus" (sheet buka bab, pilihan bundel). Tetap terpasang setelah semua bab terbuka
// agar kabar berhasil tetap tampil. Referensi: canvas → DetailNovel, DetailLanjut ("Biaya sisa cerita"), BukaBab.
export function CostSummary({ novelId, novelTitle, chapters, discountPercent, rupiahRate, balance, dailyBonus }: Props) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { lockedCount, coins } = remainingCost(chapters);
  const bundle = bundleOffer(lockedCount, coins, discountPercent);

  return (
    <>
      {notice && (
        <p
          role="status"
          className="-mb-4 flex items-center gap-2.5 rounded-lg bg-success-soft px-3.5 py-3 text-sm leading-5 font-semibold text-success"
        >
          <Check aria-hidden="true" strokeWidth={1.8} className="size-5 flex-none" />
          {notice}
        </p>
      )}
      {lockedCount > 0 && (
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
            <>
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
              <Button variant="secondary" aria-haspopup="dialog" onClick={() => setOpen(true)} className="w-full">
                Buka {lockedCount} bab sekaligus
              </Button>
              <UnlockSheet
                open={open}
                onOpenChange={setOpen}
                theme="light"
                novelTitle={novelTitle}
                heading={`${lockedCount} bab terkunci`}
                choices={[{ kind: "bundle", novelId, count: lockedCount, fullCoins: coins, coins: bundle, discountPercent }]}
                balance={balance}
                rupiahRate={rupiahRate}
                dailyBonus={dailyBonus}
                onUnlocked={(outcome) =>
                  setNotice(
                    outcome.unlockedCount === 0
                      ? "Semua bab sudah terbuka."
                      : `${outcome.unlockedCount} bab terbuka. Saldo kamu ${formatCoins(outcome.balance)}.`,
                  )
                }
              />
            </>
          )}
        </section>
      )}
    </>
  );
}
