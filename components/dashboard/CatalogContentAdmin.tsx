import { GenreManager } from "@/components/dashboard/GenreManager";
import { LoadError } from "@/components/dashboard/HomeContentAdmin";
import { PackageManager } from "@/components/dashboard/PackageManager";
import { PACKAGE_COINS_MAX, PACKAGE_LABEL_MAX, PACKAGE_PRICE_MAX, getAdminPackages } from "@/lib/data/coins";
import { GENRE_NAME_MAX, getAdminGenres } from "@/lib/data/genres";
import { requireAdmin } from "@/lib/session";

// Data halaman Genre (server). Referensi: canvas → DashGenre.
export async function GenresContent() {
  await requireAdmin();
  const result = await getAdminGenres();
  if (!result.success) return <LoadError title="Genre" text="Daftar genre gagal dimuat. Muat ulang halaman." />;
  return <GenreManager genres={result.data} nameMax={GENRE_NAME_MAX} />;
}

// Data halaman Paket koin (server). Referensi: canvas → DashPaket.
export async function PackagesContent() {
  await requireAdmin();
  const result = await getAdminPackages();
  if (!result.success) return <LoadError title="Paket koin" text="Daftar paket gagal dimuat. Muat ulang halaman." />;
  return (
    <PackageManager
      packages={result.data.packages}
      typicalPrice={result.data.typicalPrice}
      limits={{ coins: PACKAGE_COINS_MAX, price: PACKAGE_PRICE_MAX, label: PACKAGE_LABEL_MAX }}
    />
  );
}
