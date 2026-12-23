import { cn } from "@/lib/utils";

// Kerangka Beranda saat data dimuat. Referensi: canvas → BerandaMemuat.
export function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat Beranda" className="flex flex-col gap-8">
      <div className="flex gap-3 overflow-hidden px-4 py-0.5">
        <Bone className="h-54 w-[calc(100%-44px)] flex-none rounded-xl" />
        <Bone className="h-54 w-[calc(100%-44px)] flex-none rounded-xl" />
      </div>
      {[0, 1].map((shelf) => (
        <div key={shelf} className="flex flex-col gap-3.5">
          <Bone className="mx-4 h-5 w-40" />
          <div className="flex gap-3 overflow-hidden px-4">
            {[0, 1, 2, 3].map((card) => (
              <div key={card} className="flex w-35 flex-none flex-col gap-2">
                <Bone className="aspect-2/3 w-full rounded-[4px]" />
                <Bone className="h-4 w-full" />
                <Bone className="h-4 w-3/4" />
                <Bone className="h-6 w-19" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-secondary motion-reduce:animate-none", className)} />;
}
