"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useRef, useState, useTransition } from "react";

import { moderateCommentAction } from "@/actions/comments";
import { NovelCover } from "@/components/reader/NovelCover";
import { Button } from "@/components/ui/button";
import type { CommentState } from "@/lib/data/comments";
import { cn } from "@/lib/utils";

export type ModerationItem = {
  id: string;
  authorName: string;
  body: string;
  state: CommentState;
  // Waktu relatif dihitung di server ("2 jam lalu") supaya sama dengan HTML awal
  when: string;
  novelTitle: string;
  novelCoverPath: string | null;
};

const STATE: Record<CommentState, { label: string; className: string }> = {
  pending: { label: "Menunggu", className: "bg-warning-soft text-warning" },
  approved: { label: "Tampil", className: "bg-success-soft text-success" },
  hidden: { label: "Disembunyikan", className: "bg-muted text-text-secondary" },
};

const backdrop =
  "fixed inset-0 z-40 bg-foreground/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none";
const compactButton = "dash:min-h-9 dash:px-3.5";

// Daftar komentar untuk dimoderasi. Referensi: canvas → DashKomentar, DashKomentarSemua, DashKomentarHapus.
export function CommentModeration({ items }: { items: ModerationItem[] }) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [deleting, setDeleting] = useState<ModerationItem | null>(null);
  const [lastDeleting, setLastDeleting] = useState<ModerationItem | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const busyRef = useRef(false);

  function run(item: ModerationItem, action: "approve" | "hide") {
    if (busyRef.current) return;
    busyRef.current = true;
    setError(null);
    setBusyId(item.id);
    startTransition(async () => {
      try {
        const result = await moderateCommentAction({ id: item.id, action });
        if (!result.success) setError(result.error);
      } catch {
        setError("Perubahan gagal disimpan. Periksa koneksi, lalu coba lagi.");
      } finally {
        busyRef.current = false;
        setBusyId(null);
      }
    });
  }

  async function confirmDelete() {
    if (!deleting || busyRef.current) return;
    busyRef.current = true;
    setDeletePending(true);
    setError(null);
    try {
      const result = await moderateCommentAction({ id: deleting.id, action: "delete" });
      if (!result.success) setError(result.error);
      setDeleting(null);
    } catch {
      setError("Komentar gagal dihapus. Periksa koneksi, lalu coba lagi.");
      setDeleting(null);
    } finally {
      busyRef.current = false;
      setDeletePending(false);
    }
  }

  const shown = deleting ?? lastDeleting;

  return (
    <>
      {error && (
        <p role="alert" className="text-sm leading-5 text-destructive">
          {error}
        </p>
      )}
      <ul className="overflow-hidden rounded-xl border border-border bg-card">
        {items.map((item) => {
          const state = STATE[item.state];
          const busy = busyId === item.id;
          return (
            <li key={item.id} aria-busy={busy || undefined} className="-mb-px flex flex-wrap gap-4 border-b border-border px-5 py-4.5">
              <span className="block w-9 flex-none">
                <NovelCover title={item.novelTitle} coverPath={item.novelCoverPath} size="mini" />
              </span>
              <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <strong className="font-semibold wrap-anywhere">{item.authorName}</strong>
                  <span className="text-text-secondary">{item.when}</span>
                  <span className={cn("inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap", state.className)}>
                    {state.label}
                  </span>
                </div>
                <p className="max-w-[46em] text-[15px] leading-[23px] text-pretty wrap-anywhere whitespace-pre-line">{item.body}</p>
                <div className="text-[13px] leading-4.5 text-text-secondary">{item.novelTitle}</div>
              </div>
              <div className="flex flex-none items-start gap-2">
                {item.state !== "approved" && (
                  <Button variant="secondary" size="xs" className={compactButton} disabled={busy} onClick={() => run(item, "approve")}>
                    Setujui
                  </Button>
                )}
                {item.state !== "hidden" && (
                  <Button variant="outline" size="xs" className={compactButton} disabled={busy} onClick={() => run(item, "hide")}>
                    Sembunyikan
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="xs"
                  className={cn(compactButton, "text-destructive")}
                  disabled={busy}
                  onClick={() => {
                    setError(null);
                    setLastDeleting(item);
                    setDeleting(item);
                  }}
                >
                  Hapus
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      <AlertDialog.Root open={deleting !== null} onOpenChange={(next) => !next && !deletePending && setDeleting(null)}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className={backdrop} />
          <AlertDialog.Viewport className="fixed inset-0 z-40 flex items-center justify-center p-4">
            <AlertDialog.Popup className="flex w-full max-w-120 flex-col gap-5 rounded-xl bg-popover p-6 text-sm leading-5 text-popover-foreground outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
              <div>
                <AlertDialog.Title className="mb-2 text-lg leading-[26px] font-semibold text-pretty">Hapus komentar ini?</AlertDialog.Title>
                <AlertDialog.Description className="text-pretty text-text-secondary wrap-anywhere">“{shown?.body}”</AlertDialog.Description>
              </div>
              <div className="flex flex-wrap justify-end gap-2.5">
                <span className="flex-[1_1_100%] text-text-secondary">Komentar yang dihapus tidak bisa dikembalikan.</span>
                <AlertDialog.Close render={<Button type="button" variant="outline" size="sm" className={compactButton} disabled={deletePending} />}>
                  Batal
                </AlertDialog.Close>
                <Button type="button" variant="destructive" size="sm" className={compactButton} disabled={deletePending} aria-busy={deletePending} onClick={() => void confirmDelete()}>
                  {deletePending ? "Menghapus…" : "Hapus komentar"}
                </Button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
}
