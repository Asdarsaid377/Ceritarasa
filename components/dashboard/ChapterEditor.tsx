"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

import { deleteChapterAction, saveChapterAction } from "@/actions/chapters";
import { compactField } from "@/components/dashboard/RangeFilter";
import { Button } from "@/components/ui/button";
import type { ChapterDraft } from "@/lib/data/chapters";
import { coinsToRupiah, type RupiahRange } from "@/lib/pricing";
import type { ReaderTheme } from "@/lib/reading-prefs";
import { cn, countWords, formatNumber, formatRupiahRange, splitParagraphs } from "@/lib/utils";

export type ChapterLimits = { no: number; title: number; body: number; price: number };

type Props = {
  novel: { id: string; title: string };
  chapter: ChapterDraft;
  rate: RupiahRange | null;
  limits: ChapterLimits;
  // Kabar setelah bab baru tersimpan (halaman berpindah ke URL bab)
  initialNotice: string | null;
};

const THEMES: { value: ReaderTheme; label: string }[] = [
  { value: "light", label: "Terang" },
  { value: "sepia", label: "Krem" },
  { value: "dark", label: "Gelap" },
];

const field = cn(compactField, "w-full min-w-0");
const labelClass = "text-sm leading-5 font-semibold";
const hintClass = "text-[13px] leading-4.5 text-text-secondary";
const compactButton = "dash:min-h-9 dash:px-3.5";
const badge = "inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap";

// Editor bab + pratinjau ruang baca. Referensi: canvas → DashEditor.
export function ChapterEditor({ novel, chapter, rate, limits, initialNotice }: Props) {
  const ids = useId();
  const router = useRouter();
  const [no, setNo] = useState(String(chapter.no));
  const [title, setTitle] = useState(chapter.title);
  const [price, setPrice] = useState(String(chapter.price));
  const [body, setBody] = useState(chapter.body);
  const [published, setPublished] = useState(chapter.state === "published");
  const [theme, setTheme] = useState<ReaderTheme>("light");
  const [notice, setNotice] = useState<string | null>(initialNotice);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"draft" | "publish" | "delete" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const busyRef = useRef(false);

  const priceValue = Number.parseInt(price, 10) || 0;
  const paragraphs = splitParagraphs(body);
  const words = countWords(body);
  const previewTitle = title.trim() || "Judul bab";
  const priceHint = priceValue === 0 ? "0 berarti gratis" : rate ? formatRupiahRange(coinsToRupiah(priceValue, rate)) : null;

  function edited() {
    setNotice(null);
    setError(null);
  }

  async function save(publish: boolean) {
    if (busyRef.current) return;
    busyRef.current = true;
    setPending(publish ? "publish" : "draft");
    setNotice(null);
    setError(null);
    try {
      const result = await saveChapterAction({
        novelId: novel.id,
        chapterId: chapter.id,
        no: Number.parseInt(no, 10) || 0,
        title,
        body,
        price: priceValue,
        publish,
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      const message = result.published ? (published ? "Perubahan tersimpan." : `Bab ${no} sudah terbit.`) : "Draf tersimpan.";
      if (chapter.id === null) {
        router.replace(`/dashboard/novel/${novel.id}/bab/${result.id}?kabar=${encodeURIComponent(message)}`);
        return;
      }
      setPublished(result.published);
      setNotice(message);
    } catch {
      setError("Bab gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(null);
    }
  }

  async function remove() {
    if (busyRef.current || chapter.id === null) return;
    busyRef.current = true;
    setPending("delete");
    setError(null);
    try {
      const result = await deleteChapterAction({ novelId: novel.id, chapterId: chapter.id });
      if (result.success) {
        router.replace(`/dashboard/novel/${novel.id}/bab`);
        return;
      }
      setConfirmDelete(false);
      setError(result.error);
    } catch {
      setConfirmDelete(false);
      setError("Bab gagal dihapus. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(null);
    }
  }

  const canSave = title.trim() !== "" && no !== "" && pending === null;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-1 text-[13px] leading-4.5 text-text-secondary wrap-anywhere">
            <Link href="/dashboard/novel" className="underline-offset-2 hover:text-foreground hover:underline">
              Novel
            </Link>{" "}
            /{" "}
            <Link href={`/dashboard/novel/${novel.id}/bab`} className="underline-offset-2 hover:text-foreground hover:underline">
              {novel.title}
            </Link>{" "}
            / Bab
          </p>
          <h1 className="flex items-center gap-3 text-2xl leading-8 font-semibold">
            <span>{chapter.id === null && !no ? "Bab baru" : `Bab ${no}`}</span>
            {published ? (
              <span className={cn(badge, "bg-success-soft text-success")}>Terbit</span>
            ) : (
              <span className={cn(badge, "border border-dashed border-input text-text-secondary")}>Draf</span>
            )}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {notice && (
            <span role="status" className="font-semibold text-success">
              {notice}
            </span>
          )}
          {chapter.id !== null && !chapter.hasUnlocks && (
            <Button variant="ghost" size="sm" className={cn(compactButton, "text-destructive")} onClick={() => setConfirmDelete(true)} disabled={pending !== null}>
              Hapus bab
            </Button>
          )}
          {published ? (
            <Button size="sm" className={compactButton} disabled={!canSave} aria-busy={pending === "publish"} onClick={() => save(true)}>
              {pending === "publish" ? "Menyimpan…" : "Simpan perubahan"}
            </Button>
          ) : (
            <>
              <Button variant="outline" size="sm" className={compactButton} disabled={!canSave} aria-busy={pending === "draft"} onClick={() => save(false)}>
                {pending === "draft" ? "Menyimpan…" : "Simpan draf"}
              </Button>
              <Button size="sm" className={compactButton} disabled={!canSave} aria-busy={pending === "publish"} onClick={() => save(true)}>
                {pending === "publish" ? "Menerbitkan…" : "Terbitkan"}
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="-mt-2 text-sm leading-5 text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-1 flex-wrap items-stretch gap-8">
        <section aria-label="Isi bab" className="flex min-w-0 flex-[999_1_460px] flex-col gap-4.5">
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex min-w-0 flex-[0_1_88px] flex-col gap-1.5">
              <label htmlFor={`${ids}-no`} className={labelClass}>
                Nomor
              </label>
              <input
                id={`${ids}-no`}
                type="text"
                inputMode="numeric"
                value={no}
                onChange={(event) => {
                  edited();
                  setNo(event.target.value.replace(/\D/g, "").slice(0, String(limits.no).length));
                }}
                className={field}
              />
            </div>
            <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-1.5">
              <label htmlFor={`${ids}-title`} className={labelClass}>
                Judul
              </label>
              <input
                id={`${ids}-title`}
                type="text"
                value={title}
                maxLength={limits.title}
                onChange={(event) => {
                  edited();
                  setTitle(event.target.value);
                }}
                className={field}
              />
            </div>
            <div className="flex min-w-0 flex-[0_1_190px] flex-col gap-1.5">
              <label htmlFor={`${ids}-price`} className={labelClass}>
                Harga (koin)
              </label>
              <input
                id={`${ids}-price`}
                type="text"
                inputMode="numeric"
                value={price}
                aria-describedby={priceHint ? `${ids}-price-hint` : undefined}
                onChange={(event) => {
                  edited();
                  setPrice(event.target.value.replace(/\D/g, "").slice(0, String(limits.price).length));
                }}
                className={field}
              />
              {priceHint && (
                <span id={`${ids}-price-hint`} className={hintClass}>
                  {priceHint}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor={`${ids}-body`} className={labelClass}>
              Naskah
            </label>
            <textarea
              id={`${ids}-body`}
              value={body}
              maxLength={limits.body}
              placeholder="Mulai menulis di sini"
              aria-describedby={`${ids}-body-hint`}
              onChange={(event) => {
                edited();
                setBody(event.target.value);
              }}
              className="min-h-120 flex-1 resize-y rounded-lg border border-input bg-card px-5.5 py-5 font-serif text-[17px] leading-[29px] text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            />
            <div id={`${ids}-body-hint`} className={cn(hintClass, "flex flex-wrap justify-between gap-x-4 gap-y-1")}>
              <span>Teks polos. Pisahkan paragraf dengan satu baris kosong.</span>
              <span aria-live="polite" className="tabular-nums">
                {formatNumber(words)} kata · {formatNumber(paragraphs.length)} paragraf
              </span>
            </div>
          </div>
        </section>

        <section aria-labelledby={`${ids}-preview`} className="flex max-w-97.5 flex-[1_1_340px] flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <h2 id={`${ids}-preview`} className="text-sm leading-5 font-semibold">
              Pratinjau pembaca
            </h2>
            <div role="group" aria-label="Tema pratinjau" className="flex gap-0.5">
              {THEMES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={theme === option.value}
                  onClick={() => setTheme(option.value)}
                  className={cn(
                    "min-h-9 rounded-lg px-2.5 text-sm leading-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
                    theme === option.value ? "bg-primary-soft text-primary" : "text-foreground hover:bg-accent",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div data-reader-theme={theme} className="flex-1 overflow-hidden rounded-xl bg-reader-bg text-reader-fg ring-1 ring-reader-line ring-inset">
            <div className="border-b border-reader-line px-5.5 py-3">
              <p className="text-[15px] leading-5 font-semibold">{novel.title}</p>
              <p className="text-[13px] leading-4.5 opacity-80">
                Bab {no} · {previewTitle}
              </p>
            </div>
            <div className="flex flex-col gap-[1em] px-5.5 pt-6 pb-8 font-serif text-lg leading-[1.75]">
              <div>
                <p className="font-sans text-sm leading-5 font-medium opacity-80">Bab {no}</p>
                <p className="mt-1 text-[26px] leading-[34px] font-semibold text-balance">{previewTitle}</p>
              </div>
              {paragraphs.length === 0 ? (
                <p className="opacity-80">Naskahmu akan tampil di sini.</p>
              ) : (
                paragraphs.map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line text-pretty wrap-anywhere">
                    {paragraph}
                  </p>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      <AlertDialog.Root open={confirmDelete} onOpenChange={(open) => !open && pending === null && setConfirmDelete(false)}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-foreground/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
          <AlertDialog.Viewport className="fixed inset-0 z-40 flex items-center justify-center p-4">
            <AlertDialog.Popup className="flex w-full max-w-120 flex-col gap-5 rounded-xl bg-popover p-6 text-sm leading-5 text-popover-foreground outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
              <div>
                <AlertDialog.Title className="mb-2 text-lg leading-[26px] font-semibold text-pretty">
                  Hapus bab {chapter.no}: {chapter.title}?
                </AlertDialog.Title>
                <AlertDialog.Description className="text-base leading-6 text-pretty text-text-secondary dash:text-sm dash:leading-5">
                  Naskah bab ini ikut terhapus. Tindakan ini tidak bisa dibatalkan.
                </AlertDialog.Description>
              </div>
              <div className="flex flex-wrap justify-end gap-2.5">
                <AlertDialog.Close render={<Button variant="outline" size="sm" className={compactButton} />}>Batal</AlertDialog.Close>
                <Button variant="destructive" size="sm" className={compactButton} disabled={pending !== null} aria-busy={pending === "delete"} onClick={remove}>
                  {pending === "delete" ? "Menghapus…" : "Hapus bab"}
                </Button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
}
