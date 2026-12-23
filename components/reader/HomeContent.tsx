import { Library } from "lucide-react";

import { BannerCarousel } from "@/components/reader/BannerCarousel";
import { ReloadButton } from "@/components/reader/ReloadButton";
import { ShelfRow } from "@/components/reader/ShelfRow";
import { getHomeContent } from "@/lib/data/catalog";

// Isi Beranda (banner + rak) dari database. Dibaca per request → dirender di dalam <Suspense>.
export async function HomeContent() {
  const result = await getHomeContent();

  if (!result.success) {
    return (
      <HomeMessage
        title="Beranda gagal dimuat"
        body="Ada gangguan di server kami. Coba muat ulang sebentar lagi."
      />
    );
  }

  const { banners, shelves } = result.data;
  // Referensi: canvas → BerandaKosong. Banner tanpa rak tetap dianggap kosong sesuai build-plan.
  if (shelves.length === 0) {
    return (
      <HomeMessage
        title="Raknya masih kosong"
        body="Cerita pertama sedang kami susun. Mampir lagi sebentar lagi, ya."
      />
    );
  }

  return (
    <>
      {banners.length > 0 && <BannerCarousel banners={banners} />}
      {shelves.map((shelf) => (
        <ShelfRow key={shelf.id} shelf={shelf} />
      ))}
    </>
  );
}

function HomeMessage({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
      <Library aria-hidden="true" className="size-11 text-primary" strokeWidth={1.5} />
      <h2 className="mt-2 text-xl leading-7 font-semibold">{title}</h2>
      <p className="max-w-80 text-base leading-6 text-text-secondary">{body}</p>
      <div className="mt-4">
        <ReloadButton label="Muat ulang" />
      </div>
    </div>
  );
}
