"use client";

import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

const DEBOUNCE_MS = 300;

// Kotak cari Jelajah: hasil ikut berubah saat mengetik (URL ?q= diganti setelah jeda singkat).
// Input tidak dikontrol React; nilai disamakan dengan URL hanya saat input tidak sedang difokus
// (mis. setelah "Hapus pencarian" atau tombol back), agar ketikan tidak pernah tertimpa.
// Dirender di layout Jelajah (bukan page) supaya tidak di-remount — dan kehilangan fokus — setiap
// kali search params berubah. Pakai useSearchParams → wajib di dalam <Suspense>.
// Referensi: canvas → Jelajah, JelajahCari.
export function ExploreSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const genreId = searchParams.get("genre");
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Genre terbaru untuk timer yang dijadwalkan sebelum genre diganti
  const genreRef = useRef(genreId);

  useEffect(() => {
    genreRef.current = genreId;
  }, [genreId]);

  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) input.value = q;
  }, [q]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  function navigate(keyword: string) {
    if (timerRef.current) clearTimeout(timerRef.current);
    const params = new URLSearchParams();
    const trimmed = keyword.trim();
    if (trimmed) params.set("q", trimmed);
    if (genreRef.current) params.set("genre", genreRef.current);
    const query = params.toString();
    router.replace(query ? `/jelajah?${query}` : "/jelajah", { scroll: false });
  }

  function handleChange(value: string) {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => navigate(value), DEBOUNCE_MS);
  }

  function handleClear() {
    const input = inputRef.current;
    if (input) {
      input.value = "";
      input.focus();
    }
    navigate("");
  }

  return (
    // Tanpa JavaScript, form tetap mengirim ?q= (dan genre) lewat GET biasa
    <form
      role="search"
      action="/jelajah"
      onSubmit={(event) => {
        event.preventDefault();
        navigate(inputRef.current?.value ?? "");
        inputRef.current?.blur();
      }}
      className="relative px-4"
    >
      <label htmlFor="cari" className="sr-only">
        Cari judul atau tag
      </label>
      <Search
        aria-hidden="true"
        strokeWidth={1.8}
        className="pointer-events-none absolute top-3.5 left-7.5 size-5 text-text-secondary"
      />
      <input
        ref={inputRef}
        id="cari"
        name="q"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={100}
        placeholder="Cari judul atau tag"
        defaultValue={q}
        onChange={(event) => handleChange(event.target.value)}
        className="peer h-12 w-full rounded-lg border border-input bg-card pr-12 pl-11 text-base leading-6 text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-search-cancel-button]:appearance-none"
      />
      {genreId && <input type="hidden" name="genre" value={genreId} />}
      <button
        type="button"
        aria-label="Hapus pencarian"
        onClick={handleClear}
        className="absolute top-0.5 right-4.5 flex size-11 items-center justify-center rounded-lg text-foreground peer-placeholder-shown:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X aria-hidden="true" strokeWidth={1.8} className="size-5" />
      </button>
    </form>
  );
}
