import type { NovelCardData } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

const STATUS: Record<NovelCardData["status"], { label: string; className: string }> = {
  ongoing: { label: "Berlanjut", className: "bg-info-soft text-info" },
  completed: { label: "Tamat", className: "bg-success-soft text-success" },
  coming_soon: { label: "Segera terbit", className: "bg-warning-soft text-warning" },
};

type Props = {
  status: NovelCardData["status"];
  className?: string;
};

// Badge status novel. Referensi: canvas → Main, bagian "Badge" → Status; dipakai di kartu Beranda.
export function StatusBadge({ status, className }: Props) {
  const { label, className: tone } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap",
        tone,
        className,
      )}
    >
      {label}
    </span>
  );
}
