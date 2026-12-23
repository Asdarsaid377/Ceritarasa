import { Wallet } from "lucide-react";

import type { LedgerEntry } from "@/lib/data/coins";
import { formatRelativeDay } from "@/lib/dates";
import { cn, formatNumber, formatRupiah } from "@/lib/utils";

type Props = {
  entries: LedgerEntry[];
};

// Judul & keterangan riwayat dari jenis baris ledger
function describe(entry: LedgerEntry): { title: string; detail: string; reason: string | null } {
  const day = formatRelativeDay(entry.createdAt);
  switch (entry.type) {
    case "topup":
      return {
        title: "Isi koin",
        detail: `Paket ${formatNumber(entry.coins)} koin${entry.amountIdr ? `, ${formatRupiah(entry.amountIdr)}` : ""} · ${day}`,
        reason: null,
      };
    case "package_bonus":
      return { title: "Bonus paket", detail: day, reason: null };
    case "daily_bonus":
      return { title: "Bonus harian", detail: day, reason: null };
    case "unlock":
      if (entry.chapterNo !== null) {
        return { title: `Buka bab ${entry.chapterNo}`, detail: `${entry.novelTitle} · ${day}`, reason: null };
      }
      {
        // Bundel: note = "<n> bab · <judul novel>" (ditulis unlockChapters); judul boleh mengandung " · "
        const [count, ...title] = entry.note?.split(" · ") ?? [];
        return {
          title: count ? `Buka ${count}` : "Buka bab",
          detail: [title.join(" · "), day].filter(Boolean).join(" · "),
          reason: null,
        };
      }
    case "adjustment":
      return { title: "Koreksi saldo", detail: day, reason: entry.note ? `Alasan: ${entry.note}` : null };
  }
}

// Riwayat koin: semua baris ledger pembaca, terbaru dulu. Referensi: canvas → Dompet, DompetKosong.
export function WalletHistory({ entries }: Props) {
  return (
    <section>
      <h2 className="pb-2 text-xl leading-7 font-semibold">Riwayat</h2>
      {entries.length === 0 ? (
        <div className="mt-1 flex flex-col items-center gap-1.5 rounded-xl bg-surface-secondary px-6 py-7 text-center">
          <Wallet aria-hidden="true" strokeWidth={1.8} className="size-8 text-primary" />
          <p className="mt-1 font-semibold">Belum ada transaksi</p>
          <p className="text-sm leading-5 text-balance text-text-secondary">
            Koin yang masuk dan bab yang kamu buka tercatat di sini.
          </p>
        </div>
      ) : (
        <ul>
          {entries.map((entry) => {
            const { title, detail, reason } = describe(entry);
            return (
              <li key={entry.id} className="flex justify-between gap-4 border-t border-border py-3.5">
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-medium">{title}</span>
                  <span className="text-sm leading-5 text-text-secondary">{detail}</span>
                  {reason && <span className="text-sm leading-5 text-pretty text-text-secondary">{reason}</span>}
                </span>
                <span
                  className={cn(
                    "flex-none font-semibold tabular-nums",
                    entry.coins > 0 ? "text-success" : "text-foreground",
                  )}
                >
                  {entry.coins > 0 ? "+" : "−"}
                  {formatNumber(Math.abs(entry.coins))}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
