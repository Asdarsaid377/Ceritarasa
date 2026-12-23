import { LoadError } from "@/components/dashboard/HomeContentAdmin";
import { SettingsForm } from "@/components/dashboard/SettingsForm";
import { typicalChapterPrice } from "@/lib/data/coins";
import { getAppSettings } from "@/lib/data/settings";
import { requireAdmin } from "@/lib/session";
import { SETTINGS_LIMITS } from "@/lib/settings";

// Data halaman Pengaturan (server). Referensi: canvas → DashPengaturan, DashPengaturanSimpan.
export async function SettingsContent() {
  await requireAdmin();
  const [settings, typicalPrice] = await Promise.all([getAppSettings(), typicalChapterPrice().catch(() => null)]);
  if (!settings.success) return <LoadError title="Pengaturan" text="Pengaturan gagal dimuat. Muat ulang halaman." />;
  return <SettingsForm settings={settings.data} limits={SETTINGS_LIMITS} typicalChapterPrice={typicalPrice} />;
}
