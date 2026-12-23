import { cn } from "@/lib/utils";

// Kerangka ruang baca saat bab dimuat. Tidak ada artboard khusus; pola kerangka canvas → BerandaMemuat
// dengan tata letak BacaTerang.
export function ReadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat bab" className="flex flex-1 flex-col">
      <div className="flex min-h-15 items-center gap-3 border-b border-border px-3">
        <Bone className="size-8" />
        <div className="flex flex-1 flex-col gap-1.5">
          <Bone className="h-4 w-1/2" />
          <Bone className="h-3 w-1/3" />
        </div>
      </div>
      <div className="flex flex-col gap-3 px-5.5 pt-7">
        <Bone className="h-4 w-14" />
        <Bone className="mb-3 h-8 w-3/4" />
        {["w-full", "w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-full", "w-2/3"].map((width, index) => (
          <Bone key={index} className={cn("h-4", width)} />
        ))}
      </div>
    </div>
  );
}

function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-secondary motion-reduce:animate-none", className)} />;
}
