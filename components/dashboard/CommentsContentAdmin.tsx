import { MessageSquare } from "lucide-react";
import Link from "next/link";

import { CommentModeration } from "@/components/dashboard/CommentModeration";
import { LoadError } from "@/components/dashboard/HomeContentAdmin";
import { buttonVariants } from "@/components/ui/button";
import { COMMENTS_MAX, COMMENTS_PAGE, getAdminComments } from "@/lib/data/comments";
import { formatRelativeTime } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";
import { cn, formatNumber } from "@/lib/utils";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const tabClass =
  "-mb-px flex min-h-11 items-center border-b-2 px-1 text-sm leading-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

// Data halaman Komentar (server). Tab lewat ?tab=semua (default: Menunggu).
// Referensi: canvas → DashKomentar, DashKomentarSemua, DashKomentarHapus, DashKomentarKosong.
export async function CommentsAdminContent({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const all = params.tab === "semua";
  const raw = typeof params.tampil === "string" && /^\d{1,5}$/.test(params.tampil) ? Number.parseInt(params.tampil, 10) : COMMENTS_PAGE;
  const limit = Math.min(COMMENTS_MAX, Math.max(COMMENTS_PAGE, Math.ceil(raw / COMMENTS_PAGE) * COMMENTS_PAGE));
  const result = await getAdminComments(!all, limit);
  if (!result.success) return <LoadError title="Komentar" text="Daftar komentar gagal dimuat. Muat ulang halaman." />;
  const { comments, hasMore, pendingCount, totalCount } = result.data;
  const now = new Date();
  const tabs = [
    { href: "/dashboard/komentar", label: `Menunggu (${formatNumber(pendingCount)})`, current: !all },
    { href: "/dashboard/komentar?tab=semua", label: `Semua (${formatNumber(totalCount)})`, current: all },
  ];

  return (
    <>
      <h1 className="text-2xl leading-8 font-semibold">Komentar</h1>
      <nav aria-label="Komentar" className="-mt-2 flex gap-6 border-b border-border">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.current ? "page" : undefined}
            className={cn(tabClass, tab.current ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-foreground")}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {comments.length === 0 ? (
        <div className="flex min-h-105 flex-1 rounded-xl border border-border bg-card text-base leading-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
            <MessageSquare aria-hidden="true" strokeWidth={1.8} className="size-11 text-primary" />
            <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">
              {all ? "Belum ada komentar" : "Tidak ada yang menunggu"}
            </h2>
            <p className="mb-3 max-w-[20em] text-balance text-text-secondary">
              {all ? "Komentar pertama dari pembaca akan muncul di sini." : "Semua komentar sudah kamu periksa."}
            </p>
          </div>
        </div>
      ) : (
        <>
          <CommentModeration
            items={comments.map((comment) => ({
              id: comment.id,
              authorName: comment.authorName,
              body: comment.body,
              state: comment.state,
              when: formatRelativeTime(comment.createdAt, now),
              novelTitle: comment.novelTitle,
              novelCoverPath: comment.novelCoverPath,
            }))}
          />
          {hasMore && limit < COMMENTS_MAX && (
            <Link
              href={`/dashboard/komentar?${new URLSearchParams({ ...(all ? { tab: "semua" } : {}), tampil: String(limit + COMMENTS_PAGE) })}`}
              scroll={false}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "self-center hover:bg-accent dash:min-h-9 dash:px-3.5")}
            >
              Muat komentar lainnya
            </Link>
          )}
        </>
      )}
    </>
  );
}
