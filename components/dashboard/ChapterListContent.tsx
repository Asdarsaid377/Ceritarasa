import { BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { buttonVariants } from "@/components/ui/button";
import { getAdminChapters } from "@/lib/data/chapters";
import { getRupiahRate } from "@/lib/data/coins";
import { formatDate } from "@/lib/dates";
import { coinsToRupiah } from "@/lib/pricing";
import { requireAdmin } from "@/lib/session";
import { cn, formatCoins, formatNumber, formatRupiahRange } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

const badge = "inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap";

// Daftar bab satu novel. Referensi: canvas → DashBab, DashBabKosong.
export async function ChapterListContent({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [result, rate] = await Promise.all([getAdminChapters(id), getRupiahRate()]);
  if (!result.success) {
    return (
      <p role="alert" className="rounded-xl border border-border bg-card px-6 py-10 text-center text-text-secondary">
        Daftar bab gagal dimuat. Muat ulang halaman.
      </p>
    );
  }
  if (!result.data) notFound();
  const { novel, chapters } = result.data;
  const published = chapters.filter((chapter) => chapter.state === "published").length;
  const drafts = chapters.length - published;
  const newHref = `/dashboard/novel/${novel.id}/bab/baru`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-1 text-[13px] leading-4.5 text-text-secondary">
            <Link href="/dashboard/novel" className="underline-offset-2 hover:text-foreground hover:underline">
              Novel
            </Link>{" "}
            / Bab
          </p>
          <h1 className="text-2xl leading-8 font-semibold wrap-anywhere">{novel.title}</h1>
        </div>
        {chapters.length > 0 && (
          <Link href={newHref} className={cn(buttonVariants({ size: "sm" }), "hover:bg-primary-hover dash:min-h-9 dash:px-3.5")}>
            <Plus aria-hidden="true" strokeWidth={1.8} />
            Tambah bab
          </Link>
        )}
      </div>

      {chapters.length === 0 ? (
        <div className="flex flex-1 rounded-xl border border-border bg-card text-base leading-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
            <BookOpen aria-hidden="true" strokeWidth={1.8} className="size-11 text-primary" />
            <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">Belum ada bab</h2>
            <p className="mb-3 max-w-[20em] text-balance text-text-secondary">Bab yang kamu simpan sebagai draf belum terlihat oleh pembaca.</p>
            <Link href={newHref} className={cn(buttonVariants(), "hover:bg-primary-hover")}>
              Tulis bab pertama
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p className="-mt-4 text-text-secondary">
            {formatNumber(published)} bab terbit, {formatNumber(drafts)} draf · {formatNumber(novel.wordCount)} kata terbit
          </p>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-220 border-separate border-spacing-0 text-sm leading-5">
              <thead>
                <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
                  <th scope="col" className="w-[6%] border-b border-border py-3 pr-4 pl-5 font-semibold">No</th>
                  <th scope="col" className="w-[32%] border-b border-border py-3 pr-4 font-semibold">Judul</th>
                  <th scope="col" className="w-[18%] border-b border-border py-3 pr-4 font-semibold">Harga</th>
                  <th scope="col" className="w-[11%] border-b border-border py-3 pr-4 font-semibold">Status</th>
                  <th scope="col" className="w-[14%] border-b border-border py-3 pr-4 font-semibold">Tanggal terbit</th>
                  <th scope="col" className="w-[10%] border-b border-border py-3 pr-4 text-right font-semibold">Jumlah kata</th>
                  <th scope="col" className="w-[9%] border-b border-border py-3 pr-5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {chapters.map((chapter, index) => {
                  const border = index < chapters.length - 1 ? "border-b border-border" : "";
                  return (
                    <tr key={chapter.id}>
                      <td className={cn("py-3.5 pr-4 pl-5 tabular-nums", border)}>{chapter.no}</td>
                      <th scope="row" className={cn("py-3.5 pr-4 text-left font-semibold text-foreground wrap-anywhere", border)}>
                        {chapter.title}
                      </th>
                      <td className={cn("py-3.5 pr-4", border)}>
                        {chapter.price === 0 ? (
                          <span className={cn(badge, "bg-success-soft text-success")}>Gratis</span>
                        ) : (
                          <>
                            <div>{formatCoins(chapter.price)}</div>
                            {rate && (
                              <div className="text-[13px] leading-4.5 text-text-secondary">
                                {formatRupiahRange(coinsToRupiah(chapter.price, rate))}
                              </div>
                            )}
                          </>
                        )}
                      </td>
                      <td className={cn("py-3.5 pr-4", border)}>
                        {chapter.state === "published" ? (
                          <span className={cn(badge, "bg-success-soft text-success")}>Terbit</span>
                        ) : (
                          <span className={cn(badge, "border border-dashed border-input text-text-secondary")}>Draf</span>
                        )}
                      </td>
                      <td className={cn("py-3.5 pr-4", border)}>
                        {chapter.publishedAt ? formatDate(chapter.publishedAt) : <span className="text-text-secondary">Belum terbit</span>}
                      </td>
                      <td className={cn("py-3.5 pr-4 text-right tabular-nums", border)}>{formatNumber(chapter.words)}</td>
                      <td className={cn("py-3.5 pr-5", border)}>
                        <div className="flex justify-end">
                          <Link
                            href={`/dashboard/novel/${novel.id}/bab/${chapter.id}`}
                            aria-label={`Ubah bab ${chapter.no}`}
                            className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "min-h-9 px-2.5 py-1.5 hover:bg-accent")}
                          >
                            Ubah
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
