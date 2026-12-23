import { NovelCard } from "@/components/reader/NovelCard";
import type { HomeShelf } from "@/lib/data/catalog";

type Props = {
  shelf: HomeShelf;
};

// Satu rak Beranda: judul + baris kartu yang digulir horizontal. Referensi: canvas → Beranda.
export function ShelfRow({ shelf }: Props) {
  const headingId = `rak-${shelf.id}`;
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3.5">
      <h2 id={headingId} className="px-4 text-xl leading-7 font-semibold">
        {shelf.title}
      </h2>
      {/* pb-4.5 + -mb-4.5: ruang untuk bayangan sampul tanpa menambah jarak antar-rak */}
      <ul className="scrollbar-none -mb-4.5 flex snap-x snap-proximity scroll-pl-4 gap-3 overflow-x-auto px-4 pt-0.5 pb-4.5">
        {shelf.novels.map((novel) => (
          <li key={novel.id} className="flex flex-none snap-start">
            <NovelCard novel={novel} />
          </li>
        ))}
      </ul>
    </section>
  );
}
