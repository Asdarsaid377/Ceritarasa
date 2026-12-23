import { cn } from "@/lib/utils";

// Kerangka detail novel saat dimuat. Tidak ada artboard khusus; pola kerangka canvas → BerandaMemuat
// dengan tata letak DetailNovel.
export function NovelDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat novel" className="flex flex-col">
      <div className="flex justify-center border-b-8 border-secondary bg-surface-secondary px-4 pt-2">
        <Bone className="aspect-2/3 w-43 rounded-b-none" />
      </div>
      <div className="flex flex-col gap-3 px-4 pt-6">
        <Bone className="h-6 w-28" />
        <Bone className="h-8 w-3/4" />
        <Bone className="h-4 w-1/2" />
        <Bone className="mt-2 h-12 w-full rounded-lg" />
        <Bone className="mt-6 h-6 w-24" />
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-2/3" />
      </div>
    </div>
  );
}

function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-secondary motion-reduce:animate-none", className)} />;
}
