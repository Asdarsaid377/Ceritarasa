import type { FunnelRow } from "@/lib/data/stats";
import { cn, formatNumber } from "@/lib/utils";

type Props = {
  rows: FunnelRow[];
};

type Cell = { value: number; percent: number } | null;

function cell(value: number | null, base: number | null): Cell {
  if (value === null) return null;
  return { value, percent: base ? Math.round((value / base) * 100) : 0 };
}

function Bar({ percent, className }: { percent: number; className: string }) {
  return (
    <div aria-hidden="true" className="mt-1.5 h-1.5 rounded-full bg-secondary">
      <div className={cn("h-1.5 rounded-full", className)} style={{ width: `${Math.min(100, percent)}%` }} />
    </div>
  );
}

function Metric({ cell: data, barClass, strong, label }: { cell: NonNullable<Cell>; barClass: string; strong?: boolean; label?: string }) {
  return (
    <div className={cn(strong ? "font-bold" : "font-normal")}>
      <div className="flex justify-between gap-2 tabular-nums">
        {label ? <span>{label}</span> : <span>{formatNumber(data.value)}</span>}
        <span>{label ? `${formatNumber(data.value)} · ${data.percent}%` : `${data.percent}%`}</span>
      </div>
      <Bar percent={data.percent} className={barClass} />
    </div>
  );
}

// Tabel "Perjalanan pembaca per bab" (desktop) / daftar (HP) + sorotan bab paling banyak membayar & berhenti.
// Persen layar buka & lanjut dari "melihat"; persen dibuka dari "layar buka tampil". Referensi: canvas → DashRingkasan.
export function ChapterFunnel({ rows }: Props) {
  const data = rows.map((row) => ({
    ...row,
    prompt: cell(row.prompted, row.viewed),
    unlock: cell(row.unlocked, row.prompted),
    next: cell(row.continued, row.viewed),
  }));
  const payIndex = data.reduce(
    (best, row, index) => ((row.unlocked ?? 0) > 0 && (best < 0 || (row.unlocked ?? 0) > (data[best].unlocked ?? 0)) ? index : best),
    -1,
  );
  const dropOf = (row: (typeof data)[number]) => (row.continued === null ? -1 : row.viewed - row.continued);
  const stopIndex = data.reduce((best, row, index) => (dropOf(row) > 0 && (best < 0 || dropOf(row) > dropOf(data[best])) ? index : best), -1);
  const pay = payIndex >= 0 ? data[payIndex] : null;
  const stop = stopIndex >= 0 ? data[stopIndex] : null;

  return (
    <>
      {(pay || stop) && (
        <div className="flex flex-wrap gap-3">
          {pay && (
            <div className="flex-[1_1_240px] rounded-lg bg-success-soft px-4 py-3.5 text-success">
              <p className="text-[13px] leading-4.5 font-semibold">Paling banyak membayar di</p>
              <p className="text-xl leading-7 font-semibold">Bab {pay.no}</p>
              <p className="text-[13px] leading-4.5">{formatNumber(pay.unlocked ?? 0)} pembaca membuka bab ini</p>
            </div>
          )}
          {stop && (
            <div className="flex-[1_1_240px] rounded-lg bg-warning-soft px-4 py-3.5 text-warning">
              <p className="text-[13px] leading-4.5 font-semibold">Paling banyak berhenti di</p>
              <p className="text-xl leading-7 font-semibold">Bab {stop.no}</p>
              <p className="text-[13px] leading-4.5">
                {formatNumber(dropOf(stop))} dari {formatNumber(stop.viewed)} pembaca tidak lanjut
              </p>
            </div>
          )}
        </div>
      )}

      {/* HP: satu kartu per bab */}
      <ol className="dash:hidden">
        {data.map((row, index) => (
          <li key={row.chapterId} className="border-t border-border py-4">
            <div className="flex flex-col gap-2.5">
              <p className="flex gap-2.5 text-[15px] leading-[21px] font-semibold">
                <span className="w-3.5 flex-none text-text-secondary">{row.no}</span>
                <span>{row.title}</span>
              </p>
              <p className="flex justify-between gap-3">
                <span>Pembaca melihat</span>
                <span className="tabular-nums">{formatNumber(row.viewed)}</span>
              </p>
              {row.free && <p className="text-text-secondary">Bab gratis, tanpa layar buka</p>}
              {row.prompt && <Metric label="Layar buka tampil" cell={row.prompt} barClass="bg-input" />}
              {row.unlock && <Metric label="Dibuka" cell={row.unlock} barClass="bg-primary" strong={index === payIndex} />}
              {row.next && (
                <Metric
                  label="Lanjut ke bab berikutnya"
                  cell={row.next}
                  barClass={index === stopIndex ? "bg-warning" : "bg-input"}
                  strong={index === stopIndex}
                />
              )}
            </div>
          </li>
        ))}
      </ol>

      {/* Desktop: tabel */}
      <div className="hidden overflow-x-auto dash:block">
        <table className="w-full min-w-215 border-separate border-spacing-0">
          <thead>
            <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
              <th scope="col" className="w-[30%] border-b border-border pr-6 pb-2.5 font-semibold">Bab</th>
              <th scope="col" className="w-[13%] border-b border-border pr-6 pb-2.5 font-semibold">Pembaca melihat</th>
              <th scope="col" className="w-[19%] border-b border-border pr-6 pb-2.5 font-semibold">Layar buka tampil</th>
              <th scope="col" className="w-[19%] border-b border-border pr-6 pb-2.5 font-semibold">Dibuka</th>
              <th scope="col" className="w-[19%] border-b border-border pb-2.5 font-semibold">Lanjut ke bab berikutnya</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => {
              const border = index < data.length - 1 ? "border-b border-border" : "";
              return (
                <tr key={row.chapterId} className="align-top">
                  <th scope="row" className={cn("py-3.5 pr-6 text-left text-sm font-medium text-foreground", border)}>
                    <span className="flex gap-2.5">
                      <span className="w-4 flex-none text-text-secondary">{row.no}</span>
                      <span>{row.title}</span>
                    </span>
                  </th>
                  <td className={cn("py-3.5 pr-6 tabular-nums", border)}>{formatNumber(row.viewed)}</td>
                  <td className={cn("py-3.5 pr-6", border)}>
                    {row.prompt ? <Metric cell={row.prompt} barClass="bg-input" /> : <span className="text-text-secondary">Bab gratis</span>}
                  </td>
                  <td className={cn("py-3.5 pr-6", border)}>
                    {row.unlock ? (
                      <Metric cell={row.unlock} barClass="bg-primary" strong={index === payIndex} />
                    ) : (
                      <span className="text-text-secondary">Bab gratis</span>
                    )}
                  </td>
                  <td className={cn("py-3.5", border)}>
                    {row.next ? (
                      <Metric cell={row.next} barClass={index === stopIndex ? "bg-warning" : "bg-input"} strong={index === stopIndex} />
                    ) : (
                      <span className="text-text-secondary">Bab terbaru</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mb-2 text-[13px] leading-4.5 text-pretty text-text-secondary">
        Persen Layar buka tampil dan Lanjut dihitung dari Pembaca melihat. Persen Dibuka dihitung dari Layar buka tampil.
        Pembaca yang sudah membeli bundel tidak melihat layar buka lagi.
      </p>
    </>
  );
}
