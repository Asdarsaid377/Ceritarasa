const bone = "animate-pulse rounded-sm bg-secondary motion-reduce:animate-none";

// Kerangka memuat Ringkasan. Referensi: canvas → DashRingkasanMemuat.
export function SummarySkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat ringkasan" className="flex flex-col gap-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="rounded-xl border border-border bg-card p-5">
            <div className={`${bone} h-3.5 w-1/2`} />
            <div className={`${bone} mt-3 h-7 w-[70%]`} />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-border bg-card p-6">
        <div className={`${bone} h-5 w-55`} />
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className={`${bone} mt-5 h-9`} />
        ))}
      </div>
    </div>
  );
}
