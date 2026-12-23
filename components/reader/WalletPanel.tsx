"use client";

import { Check, Gift } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { claimDailyBonusAction, purchasePackageAction } from "@/actions/coins";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import type { CoinPackage } from "@/lib/data/coins";
import { coinsToRupiah, type RupiahRange } from "@/lib/pricing";
import { cn, formatCoins, formatNumber, formatRupiah, formatRupiahRange } from "@/lib/utils";

type Props = {
  balance: number;
  hasSession: boolean;
  dailyBonusCoins: number;
  bonusClaimedToday: boolean;
  packages: CoinPackage[];
  typicalChapterPrice: number | null;
  rupiahRate: RupiahRange | null;
};

type Status = { tone: "success" | "error"; text: string } | null;

// Kartu saldo + bonus harian + daftar paket (pembelian simulasi). Referensi: canvas → Dompet, DompetDiambil.
export function WalletPanel({
  balance,
  hasSession,
  dailyBonusCoins,
  bonusClaimedToday,
  packages,
  typicalChapterPrice,
  rupiahRate,
}: Props) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);

  // Paket dengan harga per koin termurah memakai warna "hemat" pada labelnya
  const rate = (pkg: CoinPackage) => pkg.priceIdr / (pkg.coins + pkg.bonus);
  const cheapestId = packages.reduce<CoinPackage | null>((best, pkg) => (!best || rate(pkg) < rate(best) ? pkg : best), null)?.id;

  async function run(key: string, action: () => Promise<{ success: true; data: { coins: number } } | { success: false; error: string }>) {
    setPending(key);
    setStatus(null);
    if (!hasSession) {
      const { error } = await authClient.signIn.anonymous();
      if (error) {
        setPending(null);
        setStatus({ tone: "error", text: "Gagal memproses. Coba lagi." });
        return;
      }
    }
    const result = await action();
    setPending(null);
    if (result.success) {
      setStatus({ tone: "success", text: `${formatCoins(result.data.coins)} masuk.` });
      router.refresh();
    } else {
      setStatus({ tone: "error", text: result.error });
      if (result.error.includes("sudah diambil")) router.refresh();
    }
  }

  return (
    <>
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-5 overflow-hidden rounded-xl border-b-8 border-primary-hover bg-primary px-5 pt-6 pb-5 text-primary-foreground">
          <div>
            <p className="text-sm leading-5">Saldo kamu</p>
            <p aria-live="polite" className="font-serif text-5xl leading-[58px] font-medium tracking-[-0.01em] wrap-anywhere">
              {formatCoins(balance)}
            </p>
            {typicalChapterPrice !== null && (
              <p className="mt-1 text-sm leading-5">
                1 bab = {formatCoins(typicalChapterPrice)}
                {rupiahRate && ` · ${formatRupiahRange(coinsToRupiah(typicalChapterPrice, rupiahRate))}`}
              </p>
            )}
          </div>
          {dailyBonusCoins > 0 &&
            (bonusClaimedToday ? (
              <p className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-primary-foreground/45 text-[15px] leading-5 font-semibold">
                <Check aria-hidden="true" strokeWidth={1.8} className="size-5" />
                Bonus berikutnya besok
              </p>
            ) : (
              <Button
                onClick={() => run("bonus", claimDailyBonusAction)}
                disabled={pending !== null}
                aria-busy={pending === "bonus" || undefined}
                className="w-full bg-primary-foreground text-primary enabled:hover:bg-primary-soft"
              >
                <Gift aria-hidden="true" strokeWidth={1.8} className="size-5" />
                {pending === "bonus" ? "Mengambil…" : `Ambil ${formatCoins(dailyBonusCoins)} hari ini`}
              </Button>
            ))}
        </div>
        {status && (
          <p
            role={status.tone === "error" ? "alert" : "status"}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3.5 py-3 text-sm leading-5 font-semibold",
              status.tone === "success" ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
            )}
          >
            {status.tone === "success" && <Check aria-hidden="true" strokeWidth={1.8} className="size-5 flex-none" />}
            {status.text}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl leading-7 font-semibold">Isi koin</h2>
        {packages.length === 0 ? (
          <p className="text-text-secondary">Paket koin belum tersedia.</p>
        ) : (
          packages.map((pkg) => {
            const total = pkg.coins + pkg.bonus;
            const info = [
              typicalChapterPrice ? `Untuk ${formatNumber(Math.floor(total / typicalChapterPrice))} bab` : null,
              `≈ ${formatRupiah(Math.round(rate(pkg)))} per koin`,
            ].filter(Boolean);
            return (
              <button
                key={pkg.id}
                type="button"
                disabled={pending !== null}
                aria-busy={pending === pkg.id || undefined}
                onClick={() => run(pkg.id, () => purchasePackageAction({ packageId: pkg.id }))}
                className="flex min-h-19 w-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-left text-card-foreground enabled:hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                    {formatCoins(pkg.coins)}
                    {pkg.label && (
                      <span
                        className={cn(
                          "inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold",
                          pkg.id === cheapestId ? "bg-success-soft text-success" : "bg-primary-soft text-primary",
                        )}
                      >
                        {pkg.label}
                      </span>
                    )}
                  </span>
                  {pkg.bonus > 0 && (
                    <span className="text-sm leading-5 font-semibold text-success">+{formatCoins(pkg.bonus)} bonus</span>
                  )}
                  <span className="text-[13px] leading-5 text-text-secondary">{info.join(" · ")}</span>
                </span>
                <span className="flex-none font-semibold tabular-nums">
                  {pending === pkg.id ? "Memproses…" : formatRupiah(pkg.priceIdr)}
                </span>
              </button>
            );
          })
        )}
      </section>
    </>
  );
}
