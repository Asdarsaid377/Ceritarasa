"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import {
  READER_FONT_SIZES,
  type ReaderFontSize,
  type ReaderTheme,
  type ReadingPrefs,
} from "@/lib/reading-prefs";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefs: ReadingPrefs;
  onChange: (prefs: ReadingPrefs) => void;
  // Kalimat contoh dari bab yang sedang dibuka, untuk pratinjau ukuran & tema
  preview: string;
};

const THEMES: { value: ReaderTheme; label: string; className: string }[] = [
  { value: "light", label: "Terang", className: "bg-reader-light-bg text-reader-light-fg" },
  { value: "sepia", label: "Krem", className: "bg-reader-sepia-bg text-reader-sepia-fg" },
  { value: "dark", label: "Gelap", className: "bg-reader-dark-bg text-reader-dark-fg" },
];

// Ukuran huruf naskah lewat variabel CSS (kelas statis agar terbaca Tailwind)
export const FONT_SIZE_CLASS: Record<ReaderFontSize, string> = {
  16: "[--reader-font-size:16px]",
  18: "[--reader-font-size:18px]",
  20: "[--reader-font-size:20px]",
  22: "[--reader-font-size:22px]",
  24: "[--reader-font-size:24px]",
};

// Bottom sheet bertema baca (dipakai juga UnlockSheet). Di-portal ke body → pasang data-reader-theme di popup.
export const SHEET_BACKDROP_CLASS =
  "fixed inset-0 z-20 bg-foreground/55 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none";
export const SHEET_POPUP_CLASS = cn(
  "fixed inset-x-0 bottom-0 z-20 mx-auto flex max-h-[92dvh] w-full max-w-120 flex-col gap-4.5 overflow-y-auto rounded-t-2xl bg-reader-sheet px-5 pt-2.5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-reader-sheet-fg outline-none",
  "transition-transform duration-240 ease-out data-ending-style:translate-y-full data-starting-style:translate-y-6 motion-reduce:transition-none",
);
export const SHEET_HANDLE_CLASS = "h-1 w-9 self-center rounded-full bg-reader-sheet-edge";

// Sheet "Tampilan baca": ukuran huruf + tema. Di-portal ke body, jadi atribut tema dipasang di popup.
// Referensi: canvas → BacaPengaturan (dan BacaTerang/Krem/Gelap, state sheet).
export function ReadingSettingsSheet({ open, onOpenChange, prefs, onChange, preview }: Props) {
  const sizeLabelId = useId();
  const themeLabelId = useId();
  const sizeIndex = READER_FONT_SIZES.indexOf(prefs.fontSize);
  const setSize = (index: number) => onChange({ ...prefs, fontSize: READER_FONT_SIZES[index] });
  const stepButton =
    "border-reader-sheet-edge bg-transparent font-serif text-reader-sheet-fg enabled:hover:bg-reader-sheet-fg/10";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={SHEET_BACKDROP_CLASS} />
        <Dialog.Popup data-reader-theme={prefs.theme} className={SHEET_POPUP_CLASS}>
          <div aria-hidden="true" className={SHEET_HANDLE_CLASS} />
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-xl leading-7 font-semibold">Tampilan baca</Dialog.Title>
            <Dialog.Close
              aria-label="Tutup"
              className="-mr-2.5 flex size-11 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X aria-hidden="true" strokeWidth={1.8} className="size-5.5" />
            </Dialog.Close>
          </div>

          <div className="flex min-h-29 items-center rounded-lg bg-reader-bg px-4.5 py-4 text-reader-fg ring-1 ring-reader-line ring-inset">
            <p className={cn("font-serif text-(length:--reader-font-size) leading-[1.75] text-pretty", FONT_SIZE_CLASS[prefs.fontSize])}>
              {preview}
            </p>
          </div>

          <div role="group" aria-labelledby={sizeLabelId}>
            <p id={sizeLabelId} className="mb-2.5 text-sm leading-5 font-semibold">
              Ukuran huruf
            </p>
            <div className="grid grid-cols-[1fr_48px_1fr] items-center gap-3">
              <Button
                variant="outline"
                aria-label="Perkecil huruf"
                disabled={sizeIndex <= 0}
                onClick={() => setSize(sizeIndex - 1)}
                className={cn(stepButton, "text-base leading-6")}
              >
                A−
              </Button>
              <span aria-live="polite" className="text-center font-semibold">
                {prefs.fontSize}
              </span>
              <Button
                variant="outline"
                aria-label="Perbesar huruf"
                disabled={sizeIndex >= READER_FONT_SIZES.length - 1}
                onClick={() => setSize(sizeIndex + 1)}
                className={cn(stepButton, "text-[22px] leading-7")}
              >
                A+
              </Button>
            </div>
          </div>

          <div role="group" aria-labelledby={themeLabelId}>
            <p id={themeLabelId} className="mb-2.5 text-sm leading-5 font-semibold">
              Tema
            </p>
            <div className="grid grid-cols-3 gap-3">
              {THEMES.map((theme) => {
                const selected = prefs.theme === theme.value;
                return (
                  <button
                    key={theme.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChange({ ...prefs, theme: theme.value })}
                    className={cn(
                      "min-h-14 rounded-lg border border-input p-2 text-[15px] leading-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      theme.className,
                      selected && "ring-2 ring-reader-cta ring-offset-2 ring-offset-reader-sheet",
                    )}
                  >
                    {theme.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
