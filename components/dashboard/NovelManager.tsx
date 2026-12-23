"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog } from "@base-ui/react/dialog";
import { Library, Plus } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useRef, useState, useTransition, type ReactNode } from "react";

import { deleteNovelAction, setNovelVisibilityAction } from "@/actions/novels";
import { NovelForm, type NovelLimits } from "@/components/dashboard/NovelForm";
import { NovelCover } from "@/components/reader/NovelCover";
import { StatusBadge } from "@/components/reader/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { AdminNovel, GenreOption } from "@/lib/data/novels";
import { cn, formatNumber } from "@/lib/utils";

type Props = {
  novels: AdminNovel[];
  genres: GenreOption[];
  limits: NovelLimits;
};

// Panel form: null = tertutup, "new" = tambah, AdminNovel = ubah
type FormTarget = null | "new" | AdminNovel;

const backdrop =
  "fixed inset-0 z-40 bg-foreground/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none";
const compactButton = "dash:min-h-9 dash:px-3.5";
const rowAction = "min-h-9 px-2.5 py-1.5 text-sm leading-5";

function draftLabel(count: number): string {
  return count === 1 ? "Satu draf bab" : `${formatNumber(count)} draf bab`;
}

// Judul & isi dialog hapus: menyebut jumlah bab terbit dan draf yang ikut terhapus.
export function deleteCopy(novel: Pick<AdminNovel, "title" | "publishedChapters" | "draftChapters">): { title: string; body: string } {
  const published = novel.publishedChapters;
  const title = `Hapus '${novel.title}'?${published > 0 ? ` ${formatNumber(published)} bab ikut terhapus.` : ""}`;
  const drafts =
    novel.draftChapters > 0
      ? `${draftLabel(novel.draftChapters)}${published > 0 ? " juga" : ""} ikut terhapus. `
      : "";
  return { title, body: `${drafts}Tindakan ini tidak bisa dibatalkan.` };
}

// Halaman Novel dashboard: tabel, panel form, dialog hapus/tolak hapus.
// Referensi: canvas → DashNovel, DashNovelForm, DashNovelHapus, DashNovelTolak, DashNovelKosong.
export function NovelManager({ novels, genres, limits }: Props) {
  const [formTarget, setFormTarget] = useState<FormTarget>(null);
  // Simpan target terakhir agar isi panel tetap ada selama animasi tutup
  const [lastFormTarget, setLastFormTarget] = useState<Exclude<FormTarget, null>>("new");
  const [deleting, setDeleting] = useState<AdminNovel | null>(null);
  const [lastDeleting, setLastDeleting] = useState<AdminNovel | null>(null);
  const [refused, setRefused] = useState<AdminNovel | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [dialogPending, setDialogPending] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);
  const busyRef = useRef(false);

  const [, startTransition] = useTransition();
  const [optimisticVisible, setOptimisticVisible] = useOptimistic(
    new Map(novels.map((novel) => [novel.id, novel.visible])),
    (current: Map<string, boolean>, change: { id: string; visible: boolean }) => new Map(current).set(change.id, change.visible),
  );
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());

  function openForm(target: Exclude<FormTarget, null>) {
    setLastFormTarget(target);
    setFormTarget(target);
  }

  function toggleVisible(novel: AdminNovel, visible: boolean) {
    setRowError(null);
    setPendingIds((ids) => new Set(ids).add(novel.id));
    startTransition(async () => {
      setOptimisticVisible({ id: novel.id, visible });
      const result = await setNovelVisibilityAction({ id: novel.id, visible });
      if (!result.success) setRowError(`${novel.title}: ${result.error}`);
      setPendingIds((ids) => {
        const next = new Set(ids);
        next.delete(novel.id);
        return next;
      });
    });
  }

  async function confirmDelete() {
    if (!deleting || busyRef.current) return;
    busyRef.current = true;
    setDialogPending(true);
    setDialogError(null);
    try {
      const result = await deleteNovelAction({ id: deleting.id });
      if (result.success) {
        setDeleting(null);
      } else if ("code" in result && result.code === "HAS_UNLOCKS") {
        const target = deleting;
        setDeleting(null);
        setRefused(target);
      } else {
        setDialogError(result.error);
      }
    } catch {
      setDialogError("Novel gagal dihapus. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setDialogPending(false);
    }
  }

  async function hideRefused() {
    if (!refused || busyRef.current) return;
    busyRef.current = true;
    setDialogPending(true);
    setDialogError(null);
    try {
      const result = await setNovelVisibilityAction({ id: refused.id, visible: false });
      if (result.success) setRefused(null);
      else setDialogError(result.error);
    } catch {
      setDialogError("Novel gagal disembunyikan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setDialogPending(false);
    }
  }

  const deleteText = lastDeleting ? deleteCopy(lastDeleting) : null;
  const formNovel = formTarget === null ? (lastFormTarget === "new" ? null : lastFormTarget) : formTarget === "new" ? null : formTarget;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl leading-8 font-semibold">Novel</h1>
        {novels.length > 0 && (
          <Button size="sm" onClick={() => openForm("new")} className={compactButton}>
            <Plus aria-hidden="true" strokeWidth={1.8} />
            Tambah novel
          </Button>
        )}
      </div>

      {rowError && (
        <p role="alert" className="text-sm leading-5 text-destructive">
          {rowError}
        </p>
      )}

      {novels.length === 0 ? (
        <div className="flex flex-1 rounded-xl border border-border bg-card text-base leading-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
            <Library aria-hidden="true" strokeWidth={1.6} className="size-11 text-primary" />
            <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">Belum ada novel</h2>
            <p className="mb-3 max-w-[20em] text-balance text-text-secondary">Tambahkan novel pertamamu, lalu tulis babnya di sini.</p>
            <Button onClick={() => openForm("new")}>Tambah novel</Button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-250 border-separate border-spacing-0 text-sm leading-5">
            <thead>
              <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
                <th scope="col" className="w-[7%] border-b border-border py-3 pr-4 pl-5 font-semibold">Sampul</th>
                <th scope="col" className="w-[26%] border-b border-border py-3 pr-4 font-semibold">Judul</th>
                <th scope="col" className="w-[14%] border-b border-border py-3 pr-4 font-semibold">Genre</th>
                <th scope="col" className="w-[11%] border-b border-border py-3 pr-4 font-semibold">Status</th>
                <th scope="col" className="w-[9%] border-b border-border py-3 pr-4 font-semibold">Label usia</th>
                <th scope="col" className="w-[6%] border-b border-border py-3 pr-4 font-semibold">Bab</th>
                <th scope="col" className="w-[8%] border-b border-border py-3 pr-4 font-semibold">Tampil</th>
                <th scope="col" className="w-[19%] border-b border-border py-3 pr-5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {novels.map((novel, index) => {
                const border = index < novels.length - 1 ? "border-b border-border" : "";
                const visible = optimisticVisible.get(novel.id) ?? novel.visible;
                return (
                  <tr key={novel.id}>
                    <td className={cn("py-3 pr-4 pl-5", border)}>
                      <span className="block w-9">
                        <NovelCover title={novel.title} coverPath={novel.coverPath} size="mini" />
                      </span>
                    </td>
                    <th scope="row" className={cn("py-3 pr-4 text-left font-semibold text-foreground", border)}>
                      <div>{novel.title}</div>
                      <div className="text-[13px] leading-4.5 font-normal break-all text-text-secondary">/{novel.slug}</div>
                    </th>
                    <td className={cn("py-3 pr-4", border)}>
                      {novel.genreName ?? <span className="text-text-secondary">—</span>}
                    </td>
                    <td className={cn("py-3 pr-4", border)}>
                      <StatusBadge status={novel.status} />
                    </td>
                    <td className={cn("py-3 pr-4", border)}>
                      {novel.ageRating === "adult" ? (
                        <span className="inline-flex h-6 items-center rounded-sm border border-input px-2 text-xs leading-4 font-semibold">18+</span>
                      ) : (
                        <span className="text-text-secondary">Umum</span>
                      )}
                    </td>
                    <td className={cn("py-3 pr-4 tabular-nums", border)}>{formatNumber(novel.publishedChapters)}</td>
                    <td className={cn("py-3 pr-4", border)}>
                      <Switch
                        checked={visible}
                        disabled={pendingIds.has(novel.id)}
                        onCheckedChange={(value) => toggleVisible(novel, value)}
                        aria-label={`Tampilkan ${novel.title}`}
                      />
                    </td>
                    <td className={cn("py-3 pr-5", border)}>
                      <div className="flex justify-end gap-1">
                        <Link
                          href={`/dashboard/novel/${novel.id}/bab`}
                          className={cn(buttonVariants({ variant: "ghost", size: "xs" }), rowAction, "hover:bg-accent")}
                        >
                          Bab
                        </Link>
                        <Button variant="ghost" size="xs" className={rowAction} onClick={() => openForm(novel)}>
                          Ubah
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          className={cn(rowAction, "text-destructive")}
                          onClick={() => {
                            setDialogError(null);
                            setLastDeleting(novel);
                            setDeleting(novel);
                          }}
                        >
                          Hapus
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog.Root open={formTarget !== null} onOpenChange={(open) => !open && setFormTarget(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className={backdrop} />
          <Dialog.Popup className="fixed inset-y-0 right-0 z-40 flex w-full max-w-150 flex-col bg-popover text-sm leading-5 text-popover-foreground outline-none transition-transform duration-200 ease-out data-ending-style:translate-x-full data-starting-style:translate-x-full motion-reduce:transition-none">
            <NovelForm
              key={formNovel?.id ?? "new"}
              novel={formNovel}
              genres={genres}
              limits={limits}
              onDone={() => setFormTarget(null)}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <AlertDialog.Root open={deleting !== null} onOpenChange={(open) => !open && !dialogPending && setDeleting(null)}>
        <ConfirmPopup
          title={deleteText?.title ?? ""}
          body={deleteText?.body ?? ""}
          error={dialogError}
          action={
            <Button variant="destructive" size="sm" className={compactButton} disabled={dialogPending} aria-busy={dialogPending} onClick={confirmDelete}>
              {dialogPending ? "Menghapus…" : "Hapus novel"}
            </Button>
          }
        />
      </AlertDialog.Root>

      <AlertDialog.Root open={refused !== null} onOpenChange={(open) => !open && !dialogPending && setRefused(null)}>
        <ConfirmPopup
          title="Novel ini tidak bisa dihapus"
          body="Novel ini sudah dibeli pembaca. Sembunyikan saja agar akses mereka tetap ada."
          error={dialogError}
          action={
            <Button size="sm" className={compactButton} disabled={dialogPending} aria-busy={dialogPending} onClick={hideRefused}>
              {dialogPending ? "Menyembunyikan…" : "Sembunyikan novel"}
            </Button>
          }
        />
      </AlertDialog.Root>
    </>
  );
}

function ConfirmPopup({ title, body, error, action }: { title: string; body: string; error: string | null; action: ReactNode }) {
  return (
    <AlertDialog.Portal>
      <AlertDialog.Backdrop className={backdrop} />
      <AlertDialog.Viewport className="fixed inset-0 z-40 flex items-center justify-center p-4">
        <AlertDialog.Popup className="flex w-full max-w-120 flex-col gap-5 rounded-xl bg-popover p-6 text-sm leading-5 text-popover-foreground outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
          <div>
            <AlertDialog.Title className="mb-2 text-lg leading-[26px] font-semibold text-pretty">{title}</AlertDialog.Title>
            <AlertDialog.Description className="text-base leading-6 text-pretty text-text-secondary dash:text-sm dash:leading-5">
              {body}
            </AlertDialog.Description>
          </div>
          {error && (
            <p role="alert" className="text-sm leading-5 text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2.5">
            <AlertDialog.Close render={<Button variant="outline" size="sm" className={compactButton} />}>Batal</AlertDialog.Close>
            {action}
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Viewport>
    </AlertDialog.Portal>
  );
}
