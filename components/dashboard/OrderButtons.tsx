"use client";

import { ArrowDown, ArrowUp } from "lucide-react";

import { cn } from "@/lib/utils";

const button =
  "flex size-9 items-center justify-center rounded-lg text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

// Nomor urut + tombol naik/turun (desain: kolom "Urutan" DashBanner/DashRakBeranda, isi rak di DashRakForm)
export function OrderButtons({
  position,
  total,
  label,
  disabled = false,
  showNumber = true,
  onMove,
}: {
  position: number;
  total: number;
  // mis. "banner" → "Naikkan banner"; atau judul novel
  label: string;
  disabled?: boolean;
  showNumber?: boolean;
  onMove: (direction: "up" | "down") => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {showNumber && <span className="w-5 tabular-nums">{position + 1}</span>}
      <button type="button" aria-label={`Naikkan ${label}`} disabled={disabled || position === 0} onClick={() => onMove("up")} className={cn(button)}>
        <ArrowUp aria-hidden="true" strokeWidth={1.8} className="size-4.5" />
      </button>
      <button type="button" aria-label={`Turunkan ${label}`} disabled={disabled || position === total - 1} onClick={() => onMove("down")} className={cn(button)}>
        <ArrowDown aria-hidden="true" strokeWidth={1.8} className="size-4.5" />
      </button>
    </div>
  );
}
