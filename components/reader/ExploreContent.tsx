import { Search } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { NovelListItem } from "@/components/reader/NovelListItem";
import { ReloadButton } from "@/components/reader/ReloadButton";
import { buttonVariants } from "@/components/ui/button";
import { parseExploreParams, searchNovels } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Link bergaya tombol outline: cn() menggabungkan kelas border bawaan dengan varian, dan
// `enabled:hover` milik tombol tidak berlaku untuk <a> sehingga hover ditambahkan di sini
const outlineLinkClass = cn(buttonVariants({ variant: "outline" }), "hover:bg-accent");

function exploreHref(q: string, genreId: string | null): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (genreId) params.set("genre", genreId);
  const query = params.toString();
  return query ? `/jelajah?${query}` : "/jelajah";
}

// Chip genre + hasil Jelajah dari search params (?q=, ?genre=); kotak cari ada di layout. Referensi: canvas → Jelajah, JelajahCari, JelajahKosong.
export async function ExploreContent({ searchParams }: Props) {
  const filters = parseExploreParams(await searchParams);
  const result = await searchNovels(filters);

  if (!result.success) {
    return (
      <ExploreMessage title="Jelajah gagal dimuat" body="Ada gangguan di server kami. Coba muat ulang sebentar lagi.">
        <ReloadButton label="Muat ulang" />
      </ExploreMessage>
    );
  }

  const { genres, activeGenreId, novels } = result.data;
  const { q } = filters;
  const chips = [{ id: null, name: "Semua" }, ...genres];

  return (
    <>
      <nav aria-label="Genre" className="scrollbar-none flex gap-2 overflow-x-auto px-4 py-3">
        {chips.map((chip) => {
          const active = chip.id === activeGenreId;
          return (
            <Link
              key={chip.id ?? "semua"}
              href={exploreHref(q, chip.id)}
              replace
              scroll={false}
              aria-current={active ? "true" : undefined}
              className={cn(
                "inline-flex min-h-11 flex-none items-center rounded-full border px-4 text-sm leading-5 font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-card text-foreground hover:bg-accent",
              )}
            >
              {chip.name}
            </Link>
          );
        })}
      </nav>

      {novels.length > 0 ? (
        <>
          <p role="status" className="px-4 pt-1 pb-3 text-sm leading-5 wrap-anywhere text-text-secondary">
            {novels.length} novel{q && ` untuk '${q}'`}
          </p>
          <ul className="flex flex-col gap-3 px-4">
            {novels.map((novel) => (
              <li key={novel.id}>
                <NovelListItem novel={novel} keyword={q} />
              </li>
            ))}
          </ul>
        </>
      ) : q ? (
        <ExploreMessage
          title={`Tidak ada novel untuk '${q}'`}
          body="Coba judul lain, atau cukup satu kata dari tag."
        >
          <Link href={exploreHref("", activeGenreId)} replace className={outlineLinkClass}>
            Hapus pencarian
          </Link>
        </ExploreMessage>
      ) : (
        <ExploreMessage title="Belum ada novel di genre ini" body="Pilih genre lain dulu, ya.">
          <Link href="/jelajah" replace className={outlineLinkClass}>
            Lihat semua genre
          </Link>
        </ExploreMessage>
      )}
    </>
  );
}

function ExploreMessage({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
      <Search aria-hidden="true" strokeWidth={1.8} className="size-10 text-primary" />
      <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">{title}</h2>
      <p className="mb-3 max-w-[20em] text-base leading-6 text-balance text-text-secondary">{body}</p>
      {children}
    </div>
  );
}
