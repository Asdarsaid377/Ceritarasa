import { ArrowLeftRight } from "lucide-react";
import Link from "next/link";

import { LoadError } from "@/components/dashboard/HomeContentAdmin";
import { ReaderManager } from "@/components/dashboard/ReaderManager";
import { buttonVariants } from "@/components/ui/button";
import {
  ADJUSTMENT_MAX,
  ADJUSTMENT_REASON_MAX,
  TRANSACTIONS_MAX,
  TRANSACTIONS_PAGE,
  getAdminTransactions,
  type AdminTransaction,
  type LedgerType,
} from "@/lib/data/coins";
import { READERS_MAX, READERS_PAGE, getAdminReaders, readerIdentity } from "@/lib/data/readers";
import { formatDateKey, formatDateTime } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";
import { cn, formatNumber, formatRupiah } from "@/lib/utils";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// ?tampil=N — jumlah baris yang dimuat, bertambah per halaman, dibatasi
function shownLimit(raw: string | string[] | undefined, page: number, max: number): number {
  const value = typeof raw === "string" && /^\d{1,5}$/.test(raw) ? Number.parseInt(raw, 10) : page;
  return Math.min(max, Math.max(page, Math.ceil(value / page) * page));
}

// Data halaman Pembaca (server). Referensi: canvas → DashPembaca, DashKoreksi, DashPembacaKosong.
export async function ReadersContent({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const limit = shownLimit((await searchParams).tampil, READERS_PAGE, READERS_MAX);
  const result = await getAdminReaders(limit);
  if (!result.success) return <LoadError title="Pembaca" text="Daftar pembaca gagal dimuat. Muat ulang halaman." />;
  return (
    <ReaderManager
      readers={result.data.readers}
      hasMore={result.data.hasMore && limit < READERS_MAX}
      nextLimit={limit + READERS_PAGE}
      limits={{ amount: ADJUSTMENT_MAX, reason: ADJUSTMENT_REASON_MAX }}
    />
  );
}

// Saringan tipe: slug URL → tipe ledger. Urutan = urutan tombol (desain DashTransaksi).
const TYPES: { slug: string; type: LedgerType; label: string; badge: string }[] = [
  { slug: "isi-koin", type: "topup", label: "Isi koin", badge: "bg-success-soft text-success" },
  { slug: "bonus-paket", type: "package_bonus", label: "Bonus paket", badge: "bg-primary-soft text-primary" },
  { slug: "bonus-harian", type: "daily_bonus", label: "Bonus harian", badge: "bg-primary-soft text-primary" },
  { slug: "buka-bab", type: "unlock", label: "Buka bab", badge: "bg-muted text-text-secondary" },
  { slug: "koreksi", type: "adjustment", label: "Koreksi", badge: "bg-warning-soft text-warning" },
];

const BUNDLE_NOTE = /^(\d+) bab · (.+)$/;

// Kolom "Referensi": apa yang dibeli/dibuka, dari data ledger (tanpa teks yang ditulis mati per transaksi)
function reference(trx: AdminTransaction): string {
  switch (trx.type) {
    case "topup": {
      const order = trx.ref?.startsWith("sim:") ? `simulasi ${trx.ref.slice(4, 12).toUpperCase()}` : trx.ref;
      return `Paket ${formatNumber(trx.coins)} koin${order ? `, ${order}` : ""}`;
    }
    case "package_bonus":
      return trx.packageCoins ? `Bonus paket ${formatNumber(trx.packageCoins)} koin` : "Bonus paket";
    case "daily_bonus":
      return trx.ref && /^\d{4}-\d{2}-\d{2}$/.test(trx.ref) ? `Bonus ${formatDateKey(trx.ref)}` : "Bonus harian";
    case "unlock": {
      if (trx.novelTitle && trx.chapterNo !== null) return `${trx.novelTitle}, bab ${trx.chapterNo}`;
      const bundle = trx.note?.match(BUNDLE_NOTE);
      return bundle ? `${bundle[2]}, bundel ${bundle[1]} bab` : (trx.note ?? "Buka bab");
    }
    case "adjustment":
      return trx.note ?? "";
  }
}

const filterLink =
  "flex min-h-10 items-center rounded-md px-3 text-sm leading-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid dash:min-h-8.5";

// Data halaman Transaksi (server, hanya baca). Referensi: canvas → DashTransaksi, DashTransaksiKosong.
export async function TransactionsContent({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const active = TYPES.find((item) => item.slug === params.tipe) ?? null;
  const limit = shownLimit(params.tampil, TRANSACTIONS_PAGE, TRANSACTIONS_MAX);
  const result = await getAdminTransactions(active?.type ?? null, limit);
  if (!result.success) return <LoadError title="Transaksi" text="Daftar transaksi gagal dimuat. Muat ulang halaman." />;
  const { transactions, hasMore, total } = result.data;
  const href = (slug: string | null, shown?: number) => {
    const query = new URLSearchParams();
    if (slug) query.set("tipe", slug);
    if (shown) query.set("tampil", String(shown));
    const text = query.toString();
    return text ? `?${text}` : "/dashboard/transaksi";
  };
  const badgeOf = new Map(TYPES.map((item) => [item.type, item]));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl leading-8 font-semibold">Transaksi</h1>
        <nav aria-label="Saring tipe" className="flex flex-wrap gap-0.5 rounded-lg border border-input bg-card p-0.5">
          {[{ slug: null, label: "Semua" }, ...TYPES].map((item) => {
            const current = (active?.slug ?? null) === item.slug;
            return (
              <Link
                key={item.label}
                href={href(item.slug)}
                aria-current={current ? "page" : undefined}
                className={cn(filterLink, current ? "bg-primary-soft text-primary" : "text-foreground hover:bg-accent")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {transactions.length === 0 ? (
        <div className="flex min-h-105 flex-1 rounded-xl border border-border bg-card text-base leading-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
            <ArrowLeftRight aria-hidden="true" strokeWidth={1.8} className="size-11 text-primary" />
            <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">
              {active && total > 0 ? `Belum ada transaksi ${active.label.toLowerCase()}` : "Belum ada transaksi"}
            </h2>
            <p className="mb-3 max-w-[20em] text-balance text-text-secondary">Setiap koin yang masuk dan keluar tercatat di sini secara otomatis.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-245 border-separate border-spacing-0 text-sm leading-5">
              <thead>
                <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
                  <th scope="col" className="w-[14%] border-b border-border py-3 pr-4 pl-5 font-semibold">Waktu (WIB)</th>
                  <th scope="col" className="w-[16%] border-b border-border py-3 pr-4 font-semibold">Pembaca</th>
                  <th scope="col" className="w-[14%] border-b border-border py-3 pr-4 font-semibold">Tipe</th>
                  <th scope="col" className="w-[10%] border-b border-border py-3 pr-4 text-right font-semibold">Koin</th>
                  <th scope="col" className="w-[13%] border-b border-border py-3 pr-8 text-right font-semibold">Rupiah</th>
                  <th scope="col" className="w-[33%] border-b border-border py-3 pr-5 font-semibold">Referensi</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((trx, index) => {
                  const border = index < transactions.length - 1 ? "border-b border-border" : "";
                  const identity = readerIdentity({ id: trx.readerId, name: trx.readerName, email: "", isAnonymous: trx.isAnonymous });
                  const kind = badgeOf.get(trx.type);
                  return (
                    <tr key={trx.id}>
                      <td className={cn("py-3 pr-4 pl-5 tabular-nums", border)}>{formatDateTime(trx.createdAt)}</td>
                      <th scope="row" className={cn("py-3 pr-4 text-left font-semibold text-foreground wrap-anywhere", border)}>
                        {trx.isAnonymous ? identity.contact : identity.name}
                      </th>
                      <td className={cn("py-3 pr-4", border)}>
                        <span className={cn("inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap", kind?.badge)}>
                          {kind?.label}
                        </span>
                      </td>
                      <td className={cn("py-3 pr-4 text-right font-semibold tabular-nums", trx.coins > 0 ? "text-success" : "text-destructive", border)}>
                        {trx.coins > 0 ? "+" : "−"}
                        {formatNumber(Math.abs(trx.coins))}
                      </td>
                      <td className={cn("py-3 pr-8 text-right tabular-nums", border)}>{trx.amountIdr ? formatRupiah(trx.amountIdr) : ""}</td>
                      <td className={cn("py-3 pr-5 wrap-anywhere", border)}>{reference(trx)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {hasMore && limit < TRANSACTIONS_MAX && (
            <Link
              href={href(active?.slug ?? null, limit + TRANSACTIONS_PAGE)}
              scroll={false}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "self-center hover:bg-accent dash:min-h-9 dash:px-3.5")}
            >
              Muat transaksi sebelumnya
            </Link>
          )}
        </>
      )}
    </>
  );
}
