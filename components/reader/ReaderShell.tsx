import type { ReactNode } from "react";

import { AgeGate } from "@/components/reader/AgeGate";
import { BottomNav } from "@/components/reader/BottomNav";
import { ReaderHeader } from "@/components/reader/ReaderHeader";
import { getBalance } from "@/lib/data/coins";
import { getAppSettings } from "@/lib/data/settings";
import { getReader } from "@/lib/session";
import { formatCoins } from "@/lib/utils";

type Props = {
  children: ReactNode;
};

// Memutuskan di server: gerbang usia ATAU aplikasi. Selama usia belum dikonfirmasi, `children`
// tidak dirender sama sekali — tidak ada konten yang terkirim ke browser.
// Membaca sesi & settings per request → wajib dipanggil di dalam <Suspense> (Cache Components).
export async function ReaderShell({ children }: Props) {
  const [settingsResult, reader] = await Promise.all([getAppSettings(), getReader()]);

  // Gagal tertutup: tanpa settings, gerbang tidak bisa ditampilkan dengan benar, jadi konten juga tidak
  if (!settingsResult.success) {
    return (
      <main className="flex flex-1 flex-col justify-center gap-2 px-7 py-12">
        <h1 className="text-xl leading-7 font-semibold">Aplikasi belum bisa dibuka</h1>
        <p className="text-base leading-6 text-text-secondary">Ada gangguan di server kami. Coba muat ulang sebentar lagi.</p>
      </main>
    );
  }
  const settings = settingsResult.data;

  const ageConfirmed = Boolean(reader?.ageConfirmedAt);
  if (settings.age_gate_enabled && !ageConfirmed) {
    return (
      <AgeGate
        appName={settings.app_name}
        tagline={settings.tagline}
        gateText={settings.age_gate_text}
        hasSession={reader !== null}
      />
    );
  }

  // Tanpa sesi (gerbang dinonaktifkan dari dashboard) saldo = 0
  let balanceLabel: string | null = formatCoins(0);
  if (reader) {
    const balance = await getBalance(reader.id);
    balanceLabel = balance.success ? formatCoins(balance.data) : null;
  }

  return (
    <>
      <ReaderHeader appName={settings.app_name} balanceLabel={balanceLabel} />
      <div className="flex flex-1 flex-col">{children}</div>
      <BottomNav />
    </>
  );
}
