"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { compactField } from "@/components/dashboard/RangeFilter";
import type { NovelOption } from "@/lib/data/stats";
import { cn } from "@/lib/utils";

// Pilih novel untuk tabel funnel (?novel=<id>), rentang tanggal tetap.
export function NovelSelect({ novels, value }: { novels: NovelOption[]; value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <select
      aria-label="Pilih novel"
      value={value}
      onChange={(event) => {
        const query = new URLSearchParams(params.toString());
        query.set("novel", event.target.value);
        router.replace(`${pathname}?${query.toString()}`, { scroll: false });
      }}
      className={cn(compactField, "w-65 max-w-full")}
    >
      {novels.map((novel) => (
        <option key={novel.id} value={novel.id}>
          {novel.title}
        </option>
      ))}
    </select>
  );
}
