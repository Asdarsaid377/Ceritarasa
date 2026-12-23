"use client";

import { Dialog } from "@base-ui/react/dialog";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

import { unlockBundleAction, unlockChapterAction } from "@/actions/coins";
import { SHEET_BACKDROP_CLASS, SHEET_HANDLE_CLASS, SHEET_POPUP_CLASS } from "@/components/reader/ReadingSettingsSheet";
import { Button, buttonVariants } from "@/components/ui/button";
import type { UnlockOutcome } from "@/lib/data/coins";
import { coinsToRupiah, type RupiahRange } from "@/lib/pricing";
import type { ReaderTheme } from "@/lib/reading-prefs";
import { cn, formatCoins, formatNumber, formatRupiahRange } from "@/lib/utils";

export type UnlockChoice =
  | { kind: "chapter"; chapterId: string; no: number; coins: number }
  | { kind: "bundle"; novelId: string; count: number; fullCoins: number; coins: number; discountPercent: number };

export type DailyBonusStatus = { coins: number; available: boolean };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: ReaderTheme;
  novelTitle: string;
  heading: string;
  // 1–2 pilihan: bab ini dan/atau semua bab sisa (bundel)
  choices: UnlockChoice[];
  balance: number;
  rupiahRate: RupiahRange | null;
  dailyBonus: DailyBonusStatus;
  onUnlocked: (outcome: UnlockOutcome, choice: UnlockChoice) => void;
};

const badge = "inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap";

// Yang dibuka sebuah pilihan, untuk kalimat saran ("… untuk membuka bab 3")
function target(choice: UnlockChoice): string {
  return choice.kind === "chapter" ? `bab ${choice.no}` : `${choice.count} bab`;
}

// Sheet buka bab: pilih bab ini / semua bab sisa (diskon), saldo sebelum & sesudah, atau arahan ke Dompet
// bila saldo kurang. Harga yang tampil dikirim sebagai `expectedCoins`; server memotong dengan harga database.
// Referensi: canvas → BukaBab, BukaBabKurang, BabTerbuka.
export function UnlockSheet({
  open,
  onOpenChange,
  theme,
  novelTitle,
  heading,
  choices,
  balance,
  rupiahRate,
  dailyBonus,
  onUnlocked,
}: Props) {
  const router = useRouter();
  const radioName = useId();
  const [picked, setPicked] = useState<UnlockChoice["kind"] | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Penjaga ketukan ganda sebelum state sempat dirender ulang
  const busyRef = useRef(false);

  const affordable = choices.filter((choice) => choice.coins <= balance);
  const active = affordable.find((choice) => choice.kind === picked) ?? affordable[0] ?? null;
  const cheapest = choices.reduce<UnlockChoice | null>((low, choice) => (!low || choice.coins < low.coins ? choice : low), null);

  function priceText(coins: number) {
    return rupiahRate ? ` · ${formatRupiahRange(coinsToRupiah(coins, rupiahRate))}` : "";
  }

  function handleOpenChange(next: boolean) {
    if (!next) setError(null);
    onOpenChange(next);
  }

  async function confirm() {
    if (!active || busyRef.current) return;
    busyRef.current = true;
    setPending(true);
    setError(null);
    const result =
      active.kind === "chapter"
        ? await unlockChapterAction({ chapterId: active.chapterId, expectedCoins: active.coins })
        : await unlockBundleAction({ novelId: active.novelId, expectedCoins: active.coins });
    busyRef.current = false;
    setPending(false);
    if (result.success) {
      onUnlocked(result.data, active);
      onOpenChange(false);
      router.refresh();
      return;
    }
    setError(result.error);
    // Saldo atau harga di layar sudah usang → ambil data terbaru
    if (result.code === "INSUFFICIENT_BALANCE" || result.code === "PRICE_CHANGED" || result.code === "BUNDLE_UNAVAILABLE") {
      router.refresh();
    }
  }

  const ctaClass = "w-full bg-reader-cta text-reader-cta-fg enabled:hover:bg-reader-cta/90";
  const laterClass = "w-full text-reader-cta enabled:hover:bg-reader-sheet-fg/10";

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={SHEET_BACKDROP_CLASS} />
        <Dialog.Popup data-reader-theme={theme} className={SHEET_POPUP_CLASS}>
          <div aria-hidden="true" className={SHEET_HANDLE_CLASS} />
          <div>
            <p className="text-sm leading-5 opacity-80">{novelTitle}</p>
            <Dialog.Title className="mt-0.5 font-serif text-xl leading-7 font-semibold text-pretty">{heading}</Dialog.Title>
          </div>

          <div role="radiogroup" aria-label="Pilihan" className="flex flex-col gap-2.5">
            {choices.map((choice) => {
              const disabled = choice.coins > balance;
              const checked = active?.kind === choice.kind;
              return (
                <label
                  key={choice.kind}
                  className={cn(
                    "flex gap-3 rounded-lg p-3.5",
                    disabled
                      ? "cursor-not-allowed bg-reader-sheet-muted"
                      : checked
                        ? "cursor-pointer bg-reader-sheet-selected ring-2 ring-reader-cta ring-inset"
                        : "cursor-pointer ring-1 ring-reader-sheet-edge ring-inset",
                  )}
                >
                  <input
                    type="radio"
                    name={radioName}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => setPicked(choice.kind)}
                    className="mt-0.5 size-5 flex-none accent-reader-cta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                  />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                      {choice.kind === "chapter"
                        ? `Buka bab ${choice.no}${choices.length > 1 ? " saja" : ""}`
                        : `Buka semua ${choice.count} bab sisa`}
                      {choice.kind === "bundle" && (
                        <span className={cn(badge, "bg-success-soft text-success")}>Hemat {choice.discountPercent}%</span>
                      )}
                      {disabled && (
                        <span className={cn(badge, "bg-warning-soft text-warning")}>
                          Kurang {formatCoins(choice.coins - balance)}
                        </span>
                      )}
                    </span>
                    <span className="text-sm leading-5 opacity-85">
                      {choice.kind === "bundle" && (
                        <>
                          <s>{formatNumber(choice.fullCoins)}</s>{" "}
                        </>
                      )}
                      {formatCoins(choice.coins)}
                      {priceText(choice.coins)}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-destructive-soft px-3.5 py-3 text-sm leading-5 font-semibold text-destructive">
              {error}
            </p>
          )}

          {active ? (
            <>
              <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-sm leading-5">
                <dt className="opacity-85">Saldo sekarang</dt>
                <dd className="text-right">{formatCoins(balance)}</dd>
                <dt className="font-semibold">Saldo setelah membuka</dt>
                <dd className="text-right font-semibold">{formatCoins(balance - active.coins)}</dd>
              </dl>
              <div className="flex flex-col gap-1">
                <Button disabled={pending} aria-busy={pending} onClick={confirm} className={ctaClass}>
                  {pending ? "Membuka bab…" : active.kind === "chapter" ? `Buka bab ${active.no}` : `Buka ${active.count} bab`}
                </Button>
                <Button variant="ghost" onClick={() => handleOpenChange(false)} className={laterClass}>
                  Nanti saja
                </Button>
              </div>
            </>
          ) : (
            cheapest && (
              <>
                <div role="status" className="flex flex-col gap-0.5">
                  <p className="flex justify-between gap-4 font-semibold">
                    <span>Saldo kurang {formatCoins(cheapest.coins - balance)}</span>
                    <span className="text-sm leading-6 font-normal opacity-85">Saldo {formatCoins(balance)}</span>
                  </p>
                  <p className="text-sm leading-5 text-pretty opacity-85">
                    {!dailyBonus.available
                      ? `Isi koin di Dompet untuk membuka ${target(cheapest)}.`
                      : balance + dailyBonus.coins >= cheapest.coins
                        ? `Bonus harian ${formatCoins(dailyBonus.coins)} sudah cukup untuk membuka ${target(cheapest)}.`
                        : `Ambil bonus harian ${formatCoins(dailyBonus.coins)}, atau isi koin di Dompet.`}
                  </p>
                </div>
                <div className="flex flex-col gap-2.5">
                  {dailyBonus.available && (
                    <Link href="/dompet" className={cn(buttonVariants(), ctaClass, "hover:bg-reader-cta/90")}>
                      Ambil bonus harian
                    </Link>
                  )}
                  <Link
                    href="/dompet"
                    className={
                      dailyBonus.available
                        ? cn(
                            buttonVariants({ variant: "outline" }),
                            "w-full border-reader-sheet-edge bg-transparent text-reader-sheet-fg hover:bg-reader-sheet-fg/10",
                          )
                        : cn(buttonVariants(), ctaClass, "hover:bg-reader-cta/90")
                    }
                  >
                    Isi koin
                  </Link>
                  <Button variant="ghost" onClick={() => handleOpenChange(false)} className={laterClass}>
                    Nanti saja
                  </Button>
                </div>
              </>
            )
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
