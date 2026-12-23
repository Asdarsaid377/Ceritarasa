"use client";

import { useState } from "react";

import { useReadingRoom } from "@/components/reader/ReadingRoom";
import { UnlockSheet, type DailyBonusStatus, type UnlockChoice } from "@/components/reader/UnlockSheet";
import { Button } from "@/components/ui/button";
import type { RupiahRange } from "@/lib/pricing";
import { formatCoins } from "@/lib/utils";

type Props = {
  novelTitle: string;
  chapter: { id: string; no: number; title: string; price: number };
  // Semua bab sisa novel ini dengan harga bundel; null bila bundel tidak berlaku
  bundle: { novelId: string; count: number; fullCoins: number; coins: number; discountPercent: number } | null;
  balance: number;
  rupiahRate: RupiahRange | null;
  dailyBonus: DailyBonusStatus;
};

// Tombol "Buka bab ini" di panel bab terkunci + sheet-nya. Setelah berhasil, ruang baca menampilkan
// kabar "Bab N terbuka" dan server mengirim isi bab lewat router.refresh().
export function ChapterUnlock({ novelTitle, chapter, bundle, balance, rupiahRate, dailyBonus }: Props) {
  const { theme, announceUnlock } = useReadingRoom();
  const [open, setOpen] = useState(false);

  const choices: UnlockChoice[] = [{ kind: "chapter", chapterId: chapter.id, no: chapter.no, coins: chapter.price }];
  if (bundle) choices.push({ kind: "bundle", ...bundle });

  return (
    <>
      <Button
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="w-full bg-reader-fg text-reader-bg enabled:hover:bg-reader-fg/90"
      >
        Buka bab ini
      </Button>
      <UnlockSheet
        open={open}
        onOpenChange={setOpen}
        theme={theme}
        novelTitle={novelTitle}
        heading={`Bab ${chapter.no}: ${chapter.title}`}
        choices={choices}
        balance={balance}
        rupiahRate={rupiahRate}
        dailyBonus={dailyBonus}
        onUnlocked={(outcome, choice) =>
          announceUnlock({
            chapterId: chapter.id,
            title:
              outcome.unlockedCount === 0
                ? `Bab ${chapter.no} sudah terbuka.`
                : choice.kind === "bundle"
                  ? `${outcome.unlockedCount} bab terbuka.`
                  : `Bab ${chapter.no} terbuka.`,
            detail: `Saldo kamu ${formatCoins(outcome.balance)}.`,
          })
        }
      />
    </>
  );
}
