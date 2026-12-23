import { cn } from "@/lib/utils";

type Props = {
  // "cover" = isi penuh di atas sampul; "outline" = garis, untuk halaman detail & kartu daftar
  variant?: "cover" | "outline";
  className?: string;
};

// Label 18+ untuk novel dengan age_rating "adult". Referensi: canvas → Main, bagian "Badge" → Usia.
export function AgeBadge({ variant = "cover", className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap",
        variant === "cover"
          ? "bg-foreground text-background ring-1 ring-background/55"
          : "border border-input text-foreground",
        className,
      )}
    >
      18+
    </span>
  );
}
