import Link from "next/link";

import { CoinIcon } from "@/components/reader/CoinIcon";

type Props = {
  appName: string;
  // null = saldo gagal dimuat
  balanceLabel: string | null;
};

// Header aplikasi pembaca. Referensi: canvas → Beranda (header sticky).
export function ReaderHeader({ appName, balanceLabel }: Props) {
  return (
    <header className="sticky top-0 z-10 flex min-h-15 items-center justify-between gap-3 bg-background py-2 pr-3 pl-4">
      <Link
        href="/"
        className="min-w-0 truncate rounded-sm font-serif text-[22px] leading-[30px] font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {appName}
      </Link>
      <Link
        href="/dompet"
        aria-label={balanceLabel ? `Saldo ${balanceLabel}, buka Dompet` : "Buka Dompet"}
        className="inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full bg-surface-secondary pr-3.5 pl-2.5 text-sm leading-5 font-semibold whitespace-nowrap text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <CoinIcon className="size-5 flex-none" />
        {balanceLabel ?? "Dompet"}
      </Link>
    </header>
  );
}
