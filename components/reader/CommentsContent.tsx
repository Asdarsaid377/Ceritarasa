import { notFound } from "next/navigation";

import { BackButton } from "@/components/reader/BackButton";
import { CommentForm } from "@/components/reader/CommentForm";
import { CommentList } from "@/components/reader/CommentList";
import { ReloadButton } from "@/components/reader/ReloadButton";
import { COMMENT_BODY_MAX, COMMENT_NAME_MAX, getNovelComments } from "@/lib/data/comments";
import { getReader } from "@/lib/session";

type Props = {
  params: Promise<{ slug: string }>;
};

// Halaman komentar satu novel: header sendiri (kembali ke novel), form, daftar.
// Referensi: canvas → Komentar, KomentarMenunggu.
export async function CommentsContent({ params }: Props) {
  const { slug } = await params;
  const reader = await getReader();
  const result = await getNovelComments(slug, reader?.id ?? null);

  if (!result.success) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-12 text-center">
        <h1 className="text-xl leading-7 font-semibold">Komentar gagal dimuat</h1>
        <p className="mb-3 text-text-secondary">Ada gangguan di server kami. Coba muat ulang sebentar lagi.</p>
        <ReloadButton label="Muat ulang" />
      </div>
    );
  }
  const data = result.data;
  if (!data) notFound();

  const empty = data.approved.length === 0 && data.ownPending.length === 0;
  return (
    <>
      <header className="sticky top-0 z-10 flex min-h-15 items-center gap-1 border-b border-border bg-background py-2 pr-2 pl-1">
        <BackButton fallbackHref={`/novel/${data.novel.slug}`} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg leading-6 font-semibold">Komentar</h1>
          <p className="truncate text-[13px] leading-4.5 text-text-secondary">{data.novel.title}</p>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-8 px-4 pt-5 pb-10">
        <CommentForm
          novelId={data.novel.id}
          defaultName={data.lastAuthorName ?? ""}
          hasSession={reader !== null}
          nameMax={COMMENT_NAME_MAX}
          bodyMax={COMMENT_BODY_MAX}
        />
        <section className="flex flex-col gap-5">
          <h2 className="text-xl leading-7 font-semibold">Komentar ({data.approvedCount})</h2>
          {empty ? (
            <p className="text-text-secondary">Belum ada komentar. Jadilah yang pertama.</p>
          ) : (
            <CommentList approved={data.approved} pending={data.ownPending} />
          )}
        </section>
      </main>
    </>
  );
}
