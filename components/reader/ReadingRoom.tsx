"use client";

import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import { recordReadingEventAction, saveProgressAction } from "@/actions/chapters";
import { FONT_SIZE_CLASS, ReadingSettingsSheet } from "@/components/reader/ReadingSettingsSheet";
import { READING_PREFS_COOKIE, serializeReadingPrefs, type ReaderTheme, type ReadingPrefs } from "@/lib/reading-prefs";
import { cn } from "@/lib/utils";

type Props = {
  chapterId: string;
  // false = bab terkunci (hanya cuplikan): tanpa progress, event unlock_prompt
  readable: boolean;
  hasSession: boolean;
  initialPrefs: ReadingPrefs;
  // Posisi terakhir (per mil) bila bab ini yang terakhir dibaca
  initialPosition: number;
  novelTitle: string;
  novelHref: string;
  subtitle: string;
  preview: string;
  children: ReactNode;
};

type UnlockNotice = { chapterId: string; title: string; detail: string };

type ReadingRoomContextValue = {
  theme: ReaderTheme;
  notice: UnlockNotice | null;
  // Dipanggil sheet buka bab setelah berhasil, sebelum halaman dimuat ulang dari server
  announceUnlock: (notice: UnlockNotice) => void;
};

const ReadingRoomContext = createContext<ReadingRoomContextValue | null>(null);

export function useReadingRoom(): ReadingRoomContextValue {
  const value = useContext(ReadingRoomContext);
  if (!value) throw new Error("useReadingRoom dipakai di luar ReadingRoom");
  return value;
}

const SAVE_DELAY_MS = 1000;
const FINISH_RATIO = 0.97;

// Rasio baca 0–1 relatif terhadap teks bab (elemen ber-atribut data-chapter-text) milik ruang baca ini.
// Dicari di dalam root sendiri: Next menyimpan halaman yang pernah dibuka tetap di DOM (tersembunyi).
function readRatio(root: HTMLElement | null): number {
  const article = root?.querySelector<HTMLElement>("[data-chapter-text]");
  if (!article) return 0;
  const top = article.getBoundingClientRect().top + window.scrollY;
  const scrollable = article.offsetHeight - window.innerHeight;
  if (scrollable <= 0) return 1;
  return Math.min(1, Math.max(0, (window.scrollY - top) / scrollable));
}

// Ruang baca: header (progres, kembali, Aa), tema & ukuran huruf, simpan posisi, event funnel.
// Isi bab (children) dirender di server. Referensi: canvas → BacaTerang, BacaKrem, BacaGelap.
export function ReadingRoom({
  chapterId,
  readable,
  hasSession,
  initialPrefs,
  initialPosition,
  novelTitle,
  novelHref,
  subtitle,
  preview,
  children,
}: Props) {
  const [prefs, setPrefs] = useState(initialPrefs);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [percent, setPercent] = useState(0);
  const [notice, setNotice] = useState<UnlockNotice | null>(null);
  // Penanda per bab agar event & pemulihan posisi tidak terulang (mis. efek ganda StrictMode)
  const rootRef = useRef<HTMLDivElement>(null);
  const trackedRef = useRef<string | null>(null);
  const finishedRef = useRef<string | null>(null);
  const restoredRef = useRef<string | null>(null);

  function updatePrefs(next: ReadingPrefs) {
    setPrefs(next);
    document.cookie = `${READING_PREFS_COOKIE}=${serializeReadingPrefs(next)}; path=/; max-age=31536000; samesite=lax`;
  }

  function announceUnlock(next: UnlockNotice) {
    setNotice(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Sekali per bab per status: catat event lihat / layar buka bab, dan tandai bab ini sebagai terakhir dibaca.
  // Bab yang baru dibuka (terkunci → terbaca) tercatat lagi sebagai chapter_view.
  useEffect(() => {
    const key = `${chapterId}:${readable}`;
    if (!hasSession || trackedRef.current === key) return;
    trackedRef.current = key;
    void recordReadingEventAction({ chapterId, type: readable ? "chapter_view" : "unlock_prompt" });
    if (readable) void saveProgressAction({ chapterId, position: initialPosition });
  }, [chapterId, readable, hasSession, initialPosition]);

  // Pulihkan posisi terakhir, lalu pantau gulir: bilah progres, event selesai, simpan posisi (dengan jeda)
  useEffect(() => {
    let saveTimer: ReturnType<typeof setTimeout> | null = null;
    let active = true;

    const onScroll = () => {
      const ratio = readRatio(rootRef.current);
      setPercent(Math.round(ratio * 100));
      if (!readable || !hasSession) return;
      if (finishedRef.current !== chapterId && ratio >= FINISH_RATIO) {
        finishedRef.current = chapterId;
        void recordReadingEventAction({ chapterId, type: "chapter_finish" });
      }
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        void saveProgressAction({ chapterId, position: Math.round(readRatio(rootRef.current) * 1000) });
      }, SAVE_DELAY_MS);
    };

    // Tunggu font naskah siap agar tinggi teks — dan posisi yang dipulihkan — tepat
    void document.fonts.ready.then(() => {
      if (!active) return;
      const article = rootRef.current?.querySelector<HTMLElement>("[data-chapter-text]");
      if (readable && initialPosition > 0 && article && restoredRef.current !== chapterId) {
        restoredRef.current = chapterId;
        const top = article.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(0, article.offsetHeight - window.innerHeight);
        window.scrollTo({ top: top + (scrollable * initialPosition) / 1000, behavior: "instant" });
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    });

    return () => {
      active = false;
      window.removeEventListener("scroll", onScroll);
      if (saveTimer) clearTimeout(saveTimer);
    };
  }, [chapterId, readable, hasSession, initialPosition]);

  return (
    <div
      ref={rootRef}
      data-reader-theme={prefs.theme}
      className={cn("relative flex flex-1 flex-col bg-reader-bg text-reader-fg", FONT_SIZE_CLASS[prefs.fontSize])}
    >
      {/* Latar tema selebar layar (di desktop menutup area luar kolom); ikut tersembunyi bersama halaman */}
      <div aria-hidden="true" className="fixed inset-0 bg-reader-bg" />
      <header className="sticky top-0 z-10 bg-reader-bg">
        <div
          role="progressbar"
          aria-label="Progres baca"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-0.75 bg-reader-line"
        >
          <div className="h-0.75 bg-reader-fg" style={{ width: `${percent}%` }} />
        </div>
        <div className="flex min-h-15 items-center gap-1 border-b border-reader-line p-1">
          <Link
            href={novelHref}
            aria-label="Kembali ke halaman novel"
            className="flex size-11 flex-none items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft aria-hidden="true" strokeWidth={1.8} className="size-5.5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] leading-5 font-semibold">{novelTitle}</p>
            <p className="truncate text-[13px] leading-4.5 opacity-80">{subtitle}</p>
          </div>
          <button
            type="button"
            aria-label="Pengaturan bacaan"
            aria-haspopup="dialog"
            onClick={() => setSettingsOpen(true)}
            className="flex min-h-11 w-12 flex-none items-center justify-center rounded-lg font-serif text-xl leading-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Aa
          </button>
        </div>
      </header>
      <ReadingRoomContext value={{ theme: prefs.theme, notice, announceUnlock }}>{children}</ReadingRoomContext>
      <ReadingSettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        prefs={prefs}
        onChange={updatePrefs}
        preview={preview}
      />
    </div>
  );
}

// Kabar "Bab N terbuka" di atas isi bab yang baru dibuka. Referensi: canvas → BabTerbuka.
export function UnlockNoticeBanner({ chapterId }: { chapterId: string }) {
  const { notice } = useReadingRoom();
  if (!notice || notice.chapterId !== chapterId) return null;
  return (
    <div
      role="status"
      className="mb-6 flex items-center gap-2.5 rounded-lg px-3.5 py-3 text-sm leading-5 ring-1 ring-reader-line ring-inset animate-in fade-in-20 duration-500 motion-reduce:animate-none"
    >
      <Check aria-hidden="true" strokeWidth={1.8} className="size-5 flex-none" />
      <span>
        <strong className="font-semibold">{notice.title}</strong> {notice.detail}
      </span>
    </div>
  );
}
