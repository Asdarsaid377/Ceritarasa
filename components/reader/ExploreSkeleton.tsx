import { cn } from "@/lib/utils";

// Kerangka chip + hasil Jelajah saat data dimuat. Tidak ada artboard khusus; memakai pola
// kerangka canvas → BerandaMemuat (tulang bg-secondary) dengan ukuran kartu daftar Jelajah.
export function ExploreSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat Jelajah" className="flex flex-col">
      <div className="flex gap-2 overflow-hidden px-4 py-3">
        {["w-16", "w-33", "w-32", "w-34"].map((width) => (
          <Bone key={width} className={cn("h-11 flex-none rounded-full", width)} />
        ))}
      </div>
      <Bone className="mx-4 mt-1 mb-3 h-5 w-24" />
      <div className="flex flex-col gap-3 px-4">
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex gap-3.5 rounded-xl border border-border bg-card p-3">
            <Bone className="h-28.5 w-19 flex-none rounded-[4px]" />
            <div className="flex flex-1 flex-col gap-2">
              <Bone className="h-4 w-3/4" />
              <Bone className="h-4 w-1/2" />
              <Bone className="h-4 w-2/3" />
              <Bone className="mt-auto h-6 w-19" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-secondary motion-reduce:animate-none", className)} />;
}
