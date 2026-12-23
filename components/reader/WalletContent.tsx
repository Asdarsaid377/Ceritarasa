import { ReloadButton } from "@/components/reader/ReloadButton";
import { WalletHistory } from "@/components/reader/WalletHistory";
import { WalletPanel } from "@/components/reader/WalletPanel";
import { getWallet } from "@/lib/data/coins";
import { getAppSettings } from "@/lib/data/settings";
import { getReader } from "@/lib/session";

// Dompet: saldo dari ledger, bonus harian, paket koin, riwayat. Referensi: canvas → Dompet.
export async function WalletContent() {
  const reader = await getReader();
  const [wallet, settings] = await Promise.all([getWallet(reader?.id ?? null), getAppSettings()]);

  if (!wallet.success || !settings.success) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-center">
        <h2 className="text-xl leading-7 font-semibold">Dompet gagal dimuat</h2>
        <p className="mb-3 text-text-secondary">Ada gangguan di server kami. Coba muat ulang sebentar lagi.</p>
        <ReloadButton label="Muat ulang" />
      </div>
    );
  }
  const data = wallet.data;

  return (
    <>
      <WalletPanel
        balance={data.balance}
        hasSession={reader !== null}
        dailyBonusCoins={settings.data.daily_bonus_coins}
        bonusClaimedToday={data.bonusClaimedToday}
        packages={data.packages}
        typicalChapterPrice={data.typicalChapterPrice}
        rupiahRate={data.rupiahRate}
      />
      <WalletHistory entries={data.history} />
    </>
  );
}
