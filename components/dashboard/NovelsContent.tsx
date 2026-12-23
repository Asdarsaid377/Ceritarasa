import { NovelManager } from "@/components/dashboard/NovelManager";
import {
  NOVEL_SLUG_MAX,
  NOVEL_SYNOPSIS_MAX,
  NOVEL_TAG_MAX,
  NOVEL_TAGS_MAX,
  NOVEL_TITLE_MAX,
  getAdminNovels,
} from "@/lib/data/novels";
import { requireAdmin } from "@/lib/session";
import { COVER_MAX_BYTES } from "@/lib/storage";

const LIMITS = {
  title: NOVEL_TITLE_MAX,
  slug: NOVEL_SLUG_MAX,
  synopsis: NOVEL_SYNOPSIS_MAX,
  tag: NOVEL_TAG_MAX,
  tags: NOVEL_TAGS_MAX,
  coverBytes: COVER_MAX_BYTES,
};

// Data halaman Novel (server). requireAdmin() di sini juga, bukan hanya di layout: halaman wajib menjaga dirinya sendiri.
export async function NovelsContent() {
  await requireAdmin();
  const result = await getAdminNovels();
  if (!result.success) {
    return (
      <>
        <h1 className="text-2xl leading-8 font-semibold">Novel</h1>
        <p role="alert" className="rounded-xl border border-border bg-card px-6 py-10 text-center text-text-secondary">
          Daftar novel gagal dimuat. Muat ulang halaman.
        </p>
      </>
    );
  }
  return <NovelManager novels={result.data.novels} genres={result.data.genres} limits={LIMITS} />;
}
