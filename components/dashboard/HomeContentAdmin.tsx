import { BannerManager } from "@/components/dashboard/BannerManager";
import { ShelfManager } from "@/components/dashboard/ShelfManager";
import { BANNER_TEXT_MAX, SHELF_NOVELS_MAX, SHELF_TITLE_MAX, getAdminBanners, getAdminShelves } from "@/lib/data/home";
import { requireAdmin } from "@/lib/session";

export function LoadError({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h1 className="text-2xl leading-8 font-semibold">{title}</h1>
      <p role="alert" className="rounded-xl border border-border bg-card px-6 py-10 text-center text-text-secondary">
        {text}
      </p>
    </>
  );
}

// Data halaman Banner (server). Referensi: canvas → DashBanner.
export async function BannersContent() {
  await requireAdmin();
  const result = await getAdminBanners();
  if (!result.success) return <LoadError title="Banner" text="Daftar banner gagal dimuat. Muat ulang halaman." />;
  return <BannerManager banners={result.data.banners} novels={result.data.novels} textMax={BANNER_TEXT_MAX} />;
}

// Data halaman Rak beranda (server). Referensi: canvas → DashRakBeranda.
export async function ShelvesContent() {
  await requireAdmin();
  const result = await getAdminShelves();
  if (!result.success) return <LoadError title="Rak beranda" text="Daftar rak gagal dimuat. Muat ulang halaman." />;
  return <ShelfManager shelves={result.data.shelves} novels={result.data.novels} limits={{ title: SHELF_TITLE_MAX, novels: SHELF_NOVELS_MAX }} />;
}
