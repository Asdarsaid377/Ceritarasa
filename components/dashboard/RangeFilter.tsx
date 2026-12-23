"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { resolveDateRange, type DateRangeKey } from "@/lib/dates";
import { cn } from "@/lib/utils";

const OPTIONS: { key: DateRangeKey; label: string }[] = [
  { key: "7", label: "7 hari" },
  { key: "30", label: "30 hari" },
  { key: "kustom", label: "Kustom" },
];

export const compactField =
  "h-12 rounded-lg border border-input bg-card px-3 text-base leading-6 text-foreground dash:h-10 dash:text-sm dash:leading-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

// Filter rentang tanggal Ringkasan (search params ?rentang, ?dari, ?sampai). Referensi: canvas → DashRingkasan.
export function RangeFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const range = resolveDateRange({
    rentang: params.get("rentang") ?? undefined,
    dari: params.get("dari") ?? undefined,
    sampai: params.get("sampai") ?? undefined,
  });

  function apply(next: Record<string, string | null>) {
    const query = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value === null) query.delete(key);
      else query.set(key, value);
    }
    router.replace(`${pathname}?${query.toString()}`, { scroll: false });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {range.key === "kustom" && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="Dari tanggal"
            value={range.from}
            onChange={(event) => event.target.value && apply({ rentang: "kustom", dari: event.target.value, sampai: range.to })}
            className={cn(compactField, "w-37")}
          />
          <span>sampai</span>
          <input
            type="date"
            aria-label="Sampai tanggal"
            value={range.to}
            onChange={(event) => event.target.value && apply({ rentang: "kustom", dari: range.from, sampai: event.target.value })}
            className={cn(compactField, "w-37")}
          />
        </div>
      )}
      <div role="group" aria-label="Rentang tanggal" className="flex gap-0.5 rounded-lg border border-input bg-card p-0.5">
        {OPTIONS.map(({ key, label }) => {
          const active = range.key === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() =>
                apply(key === "kustom" ? { rentang: "kustom", dari: range.from, sampai: range.to } : { rentang: key, dari: null, sampai: null })
              }
              className={cn(
                "min-h-11 rounded-[7px] px-3.5 text-sm leading-5 font-semibold dash:min-h-9",
                active ? "bg-primary-soft text-primary" : "text-foreground hover:bg-accent",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
