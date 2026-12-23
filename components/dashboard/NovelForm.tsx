"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Upload, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent } from "react";

import { saveNovelAction } from "@/actions/novels";
import { compactField } from "@/components/dashboard/RangeFilter";
import { NovelCover } from "@/components/reader/NovelCover";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { AdminNovel, GenreOption } from "@/lib/data/novels";
import { cn, slugify } from "@/lib/utils";

export type NovelLimits = {
  title: number;
  slug: number;
  synopsis: number;
  tag: number;
  tags: number;
  coverBytes: number;
};

type Props = {
  // null = tambah novel baru
  novel: AdminNovel | null;
  genres: GenreOption[];
  limits: NovelLimits;
  onDone: () => void;
};

const COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];

const STATUS_OPTIONS: { value: AdminNovel["status"]; label: string }[] = [
  { value: "ongoing", label: "Berlanjut" },
  { value: "completed", label: "Tamat" },
  { value: "coming_soon", label: "Segera terbit" },
];

const field = cn(compactField, "w-full min-w-0");
const labelClass = "text-sm leading-5 font-semibold";
const hintClass = "text-[13px] leading-4.5 text-text-secondary";

// Isi panel tambah/ubah novel. Referensi: canvas → DashNovelForm (panel kanan 600px).
// Dirender di dalam Dialog.Popup milik NovelManager; state di-reset lewat `key` per novel.
export function NovelForm({ novel, genres, limits, onDone }: Props) {
  const ids = useId();
  const [title, setTitle] = useState(novel?.title ?? "");
  const [slug, setSlug] = useState(novel?.slug ?? "");
  // Novel baru: slug mengikuti judul sampai diubah manual. Novel lama: slug tidak berubah sendiri (tautan lama tetap jalan).
  const [slugTouched, setSlugTouched] = useState(novel !== null);
  const [synopsis, setSynopsis] = useState(novel?.synopsis ?? "");
  const [genreId, setGenreId] = useState(novel?.genreId ?? "");
  const [status, setStatus] = useState<AdminNovel["status"]>(novel?.status ?? "ongoing");
  const [tags, setTags] = useState<string[]>(novel?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");
  const [ageRating, setAgeRating] = useState<AdminNovel["ageRating"]>(novel?.ageRating ?? "general");
  const [visible, setVisible] = useState(novel?.visible ?? false);
  const [cover, setCover] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);

  const previewRef = useRef<string | null>(null);

  // Lepas URL blob pratinjau saat panel ditutup
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  function pickCover(file: File | undefined) {
    if (!file) return;
    if (!COVER_TYPES.includes(file.type)) {
      setError("Sampul harus gambar JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > limits.coverBytes) {
      setError(`Sampul paling besar ${limits.coverBytes / 1024 / 1024} MB.`);
      return;
    }
    setError(null);
    setCover(file);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = URL.createObjectURL(file);
    setPreview(previewRef.current);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    pickCover(event.dataTransfer.files[0]);
  }

  function addTag() {
    const value = tagDraft.trim().slice(0, limits.tag);
    if (!value) return;
    if (tags.length >= limits.tags) {
      setError(`Paling banyak ${limits.tags} tag.`);
      return;
    }
    if (!tags.some((tag) => tag.toLowerCase() === value.toLowerCase())) setTags([...tags, value]);
    setTagDraft("");
  }

  function onTagKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag();
    } else if (event.key === "Backspace" && tagDraft === "" && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    setPending(true);
    setError(null);
    const data = new FormData();
    if (novel) data.set("id", novel.id);
    data.set("title", title);
    data.set("slug", slug);
    data.set("synopsis", synopsis);
    data.set("genreId", genreId);
    data.set("status", status);
    data.set("ageRating", ageRating);
    data.set("visible", String(visible));
    for (const tag of tagDraft.trim() ? [...tags, tagDraft.trim()] : tags) data.append("tag", tag);
    if (cover) data.set("cover", cover);
    try {
      const result = await saveNovelAction(data);
      if (result.success) {
        onDone();
        return;
      }
      setError(result.error);
    } catch {
      setError("Novel gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(false);
    }
  }

  const canSave = title.trim() !== "" && slug.trim() !== "" && !pending;

  return (
    <form onSubmit={onSubmit} className="flex h-full min-h-0 flex-col" noValidate>
      <div className="flex flex-none items-center justify-between border-b border-border py-3.5 pr-3.5 pl-6">
        <Dialog.Title className="text-lg leading-[26px] font-semibold">{novel ? "Ubah novel" : "Tambah novel"}</Dialog.Title>
        <Dialog.Close
          aria-label="Tutup"
          className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <X aria-hidden="true" strokeWidth={1.8} className="size-5.5" />
        </Dialog.Close>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto px-6 py-5">
        <div className="flex gap-5">
          <span className="w-28 flex-none">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- pratinjau blob lokal, bukan aset yang dioptimasi
              <img src={preview} alt="Pratinjau sampul" className="aspect-2/3 w-full rounded-[4px] object-cover" />
            ) : (
              <NovelCover title={title || "Judul novel"} coverPath={novel?.coverPath ?? null} size="thumb" label="Pratinjau sampul" />
            )}
          </span>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-start justify-center gap-2 rounded-lg border border-dashed border-input p-4",
              dragging && "border-primary bg-primary-soft",
            )}
          >
            <span className={labelClass}>Sampul</span>
            <span className={hintClass}>
              Tarik gambar ke sini, atau pilih dari komputer. JPG, PNG, atau WebP, maksimal {limits.coverBytes / 1024 / 1024} MB, rasio 2:3.
            </span>
            <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 overflow-hidden rounded-lg border border-input bg-card px-4 text-sm leading-5 font-semibold text-foreground hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid dash:min-h-9 dash:px-3.5">
              <Upload aria-hidden="true" strokeWidth={1.8} className="size-4.5" />
              {cover || novel?.coverPath ? "Ganti sampul" : "Pilih sampul"}
              <input
                type="file"
                accept={COVER_TYPES.join(",")}
                onChange={(event) => pickCover(event.target.files?.[0])}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
            {cover && <span className={cn(hintClass, "break-all")}>{cover.name}</span>}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-title`} className={labelClass}>
            Judul
          </label>
          <input
            id={`${ids}-title`}
            type="text"
            value={title}
            maxLength={limits.title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!slugTouched) setSlug(slugify(event.target.value).slice(0, limits.slug));
            }}
            className={field}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-slug`} className={labelClass}>
            Slug
          </label>
          <input
            id={`${ids}-slug`}
            type="text"
            value={slug}
            maxLength={limits.slug}
            aria-describedby={`${ids}-slug-hint`}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
            }}
            onBlur={() => setSlug(slugify(slug))}
            className={field}
          />
          <span id={`${ids}-slug-hint`} className={cn(hintClass, "break-all")}>
            Alamat halaman: /novel/{slug}
          </span>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-synopsis`} className={labelClass}>
            Sinopsis
          </label>
          <textarea
            id={`${ids}-synopsis`}
            value={synopsis}
            maxLength={limits.synopsis}
            onChange={(event) => setSynopsis(event.target.value)}
            className={cn(field, "h-31 resize-y py-2.5 dash:h-31")}
          />
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-4.5">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`${ids}-genre`} className={labelClass}>
              Genre
            </label>
            <select id={`${ids}-genre`} value={genreId} onChange={(event) => setGenreId(event.target.value)} className={field}>
              <option value="">Tanpa genre</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`${ids}-status`} className={labelClass}>
              Status
            </label>
            <select
              id={`${ids}-status`}
              value={status}
              onChange={(event) => {
                const next = STATUS_OPTIONS.find((option) => option.value === event.target.value);
                if (next) setStatus(next.value);
              }}
              className={field}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${ids}-tag`} className={labelClass}>
            Tag
          </label>
          <div className="flex flex-wrap gap-1.5 rounded-lg border border-input bg-card p-1.25 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring has-[input:focus-visible]:outline-solid">
            {tags.map((tag) => (
              <span key={tag} className="inline-flex h-7 items-center rounded-md bg-muted pl-2.5 text-[13px] leading-4.5">
                {tag}
                <button
                  type="button"
                  aria-label={`Hapus tag ${tag}`}
                  onClick={() => setTags(tags.filter((item) => item !== tag))}
                  className="flex size-7 items-center justify-center rounded-md text-text-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <X aria-hidden="true" strokeWidth={1.8} className="size-3.5" />
                </button>
              </span>
            ))}
            <input
              id={`${ids}-tag`}
              type="text"
              value={tagDraft}
              maxLength={limits.tag}
              placeholder="Tambah tag"
              aria-describedby={`${ids}-tag-hint`}
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={onTagKey}
              className="h-7 min-w-0 flex-[1_1_110px] bg-transparent px-1.5 text-base leading-5 text-foreground outline-none placeholder:text-muted-foreground dash:text-sm"
            />
          </div>
          <span id={`${ids}-tag-hint`} className={hintClass}>
            Tekan Enter untuk menambah.
          </span>
        </div>

        <div className="flex flex-wrap items-end gap-4.5">
          <div className="flex flex-[1_1_220px] flex-col gap-1.5">
            <span id={`${ids}-age`} className={labelClass}>
              Label usia
            </span>
            <div role="group" aria-labelledby={`${ids}-age`} className="flex gap-0.5 rounded-lg border border-input p-0.5">
              {(
                [
                  ["general", "Umum"],
                  ["adult", "18+"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={ageRating === value}
                  onClick={() => setAgeRating(value)}
                  className={cn(
                    "min-h-10 flex-1 rounded-md text-sm leading-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid dash:min-h-8.5",
                    ageRating === value ? "bg-primary-soft text-primary" : "text-foreground hover:bg-accent",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex min-h-10 flex-[1_1_220px] items-center justify-between gap-3">
            <span>
              <span id={`${ids}-visible`} className={cn(labelClass, "block")}>
                Tampil di aplikasi
              </span>
              <span className={hintClass}>Pembaca bisa menemukannya</span>
            </span>
            <Switch checked={visible} onCheckedChange={(value) => setVisible(value)} aria-labelledby={`${ids}-visible`} />
          </div>
        </div>
      </div>

      <div className="flex flex-none flex-col gap-3 border-t border-border px-6 py-3.5">
        {error && (
          <p role="alert" className="text-sm leading-5 text-destructive">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2.5">
          <Dialog.Close render={<Button type="button" variant="outline" size="sm" className="dash:min-h-9 dash:px-3.5" />}>Batal</Dialog.Close>
          <Button type="submit" size="sm" disabled={!canSave} aria-busy={pending} className="dash:min-h-9 dash:px-3.5">
            {pending ? "Menyimpan…" : "Simpan"}
          </Button>
        </div>
      </div>
    </form>
  );
}
