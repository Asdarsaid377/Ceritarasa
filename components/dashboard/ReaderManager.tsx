"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Check, UserRound } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";

import { adjustBalanceAction } from "@/actions/readers";
import { compactField } from "@/components/dashboard/RangeFilter";
import { Button, buttonVariants } from "@/components/ui/button";
import type { AdminReader } from "@/lib/data/readers";
import { formatDate } from "@/lib/dates";
import { cn, formatCoins, formatNumber } from "@/lib/utils";

type Limits = { amount: number; reason: number };

type Props = { readers: AdminReader[]; hasMore: boolean; nextLimit: number; limits: Limits };

const backdrop =
  "fixed inset-0 z-40 bg-foreground/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none";
const badge = "inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold";

// Halaman Pembaca dashboard. Referensi: canvas → DashPembaca, DashKoreksi, DashPembacaKosong.
export function ReaderManager({ readers, hasMore, nextLimit, limits }: Props) {
  const [target, setTarget] = useState<AdminReader | null>(null);
  const [lastTarget, setLastTarget] = useState<AdminReader | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const shown = target ?? lastTarget;

  function open(reader: AdminReader) {
    setNotice(null);
    setLastTarget(reader);
    setTarget(reader);
  }

  return (
    <>
      <h1 className="text-2xl leading-8 font-semibold">Pembaca</h1>

      {notice && (
        <div role="status" className="flex items-center gap-2.5 rounded-lg bg-success-soft px-3.5 py-3 font-semibold text-success">
          <Check aria-hidden="true" strokeWidth={1.8} className="size-5 flex-none" />
          {notice}
        </div>
      )}

      {readers.length === 0 ? (
        <div className="flex min-h-105 flex-1 rounded-xl border border-border bg-card text-base leading-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
            <UserRound aria-hidden="true" strokeWidth={1.8} className="size-11 text-primary" />
            <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">Belum ada pembaca</h2>
            <p className="mb-3 max-w-[20em] text-balance text-text-secondary">Pembaca muncul di sini setelah pertama kali membuka aplikasi.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-230 border-separate border-spacing-0 text-sm leading-5">
              <thead>
                <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
                  <th scope="col" className="w-[28%] border-b border-border py-3 pr-4 pl-5 font-semibold">Pembaca</th>
                  <th scope="col" className="w-[13%] border-b border-border py-3 pr-4 font-semibold">Saldo</th>
                  <th scope="col" className="w-[12%] border-b border-border py-3 pr-4 font-semibold">Bab dibuka</th>
                  <th scope="col" className="w-[18%] border-b border-border py-3 pr-4 font-semibold">Status usia</th>
                  <th scope="col" className="w-[14%] border-b border-border py-3 pr-4 font-semibold">Tanggal daftar</th>
                  <th scope="col" className="w-[15%] border-b border-border py-3 pr-5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {readers.map((reader, index) => {
                  const border = index < readers.length - 1 ? "border-b border-border" : "";
                  return (
                    <tr key={reader.id}>
                      <th scope="row" className={cn("py-3 pr-4 pl-5 text-left font-semibold text-foreground", border)}>
                        <div className="wrap-anywhere">{reader.name}</div>
                        <div className="text-[13px] leading-4.5 font-normal text-text-secondary wrap-anywhere">{reader.contact}</div>
                      </th>
                      <td className={cn("py-3 pr-4 tabular-nums", border)}>{formatCoins(reader.balance)}</td>
                      <td className={cn("py-3 pr-4 tabular-nums", border)}>{formatNumber(reader.unlockedCount)}</td>
                      <td className={cn("py-3 pr-4", border)}>
                        {reader.ageConfirmed ? (
                          <span className={cn(badge, "bg-success-soft text-success")}>Sudah konfirmasi</span>
                        ) : (
                          <span className={cn(badge, "bg-warning-soft text-warning")}>Belum</span>
                        )}
                      </td>
                      <td className={cn("py-3 pr-4", border)}>{formatDate(reader.createdAt)}</td>
                      <td className={cn("py-3 pr-5", border)}>
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="xs"
                            className="min-h-9 px-2.5 py-1.5"
                            aria-label={`Koreksi saldo ${reader.shortName}`}
                            onClick={() => open(reader)}
                          >
                            Koreksi saldo
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {hasMore && (
            <Link
              href={`?tampil=${nextLimit}`}
              scroll={false}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "self-center hover:bg-accent dash:min-h-9 dash:px-3.5")}
            >
              Muat pembaca lainnya
            </Link>
          )}
        </>
      )}

      <Dialog.Root open={target !== null} onOpenChange={(next) => !next && setTarget(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className={backdrop} />
          <Dialog.Viewport className="fixed inset-0 z-40 flex items-center justify-center p-4">
            <Dialog.Popup className="flex max-h-full w-full max-w-120 flex-col overflow-y-auto rounded-xl bg-popover p-6 text-sm leading-5 text-popover-foreground outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
              {shown && (
                <AdjustForm
                  key={shown.id}
                  reader={shown}
                  limits={limits}
                  onDone={(balance) => {
                    setTarget(null);
                    setNotice(`Saldo ${shown.shortName} sekarang ${formatCoins(balance)}.`);
                  }}
                />
              )}
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function AdjustForm({ reader, limits, onDone }: { reader: AdminReader; limits: Limits; onDone: (balance: number) => void }) {
  const ids = useId();
  const [direction, setDirection] = useState<"add" | "subtract">("add");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);
  // Satu id per dialog: kirim ulang (mis. koneksi putus) tidak mencatat koreksi dua kali
  const [requestId] = useState(() => crypto.randomUUID());

  const value = amount === "" ? 0 : Number.parseInt(amount, 10);
  const after = reader.balance + (direction === "add" ? value : -value);
  const negative = after < 0;
  const canSave = value > 0 && !negative && reason.trim() !== "";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current || !canSave) return;
    busyRef.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await adjustBalanceAction({ readerId: reader.id, direction, amount: value, reason, requestId });
      if (result.success) onDone(result.data.balance);
      else setError(result.error);
    } catch {
      setError("Koreksi gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(false);
    }
  }

  const labelClass = "text-sm leading-5 font-semibold";

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4.5">
      <div>
        <Dialog.Title className="text-lg leading-[26px] font-semibold">Koreksi saldo</Dialog.Title>
        <Dialog.Description className="mt-0.5 text-text-secondary wrap-anywhere">
          {reader.name}, {reader.contact}
        </Dialog.Description>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${ids}-amount`} className={labelClass}>
          Jumlah koin
        </label>
        <div className="flex gap-2.5">
          <div role="group" aria-label="Tambah atau kurangi" className="flex w-54 flex-none gap-0.5 rounded-lg border border-input p-px whitespace-nowrap">
            {(
              [
                ["add", "+ Tambah"],
                ["subtract", "− Kurangi"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={direction === key}
                onClick={() => setDirection(key)}
                className={cn(
                  "min-h-10 flex-1 rounded-md text-sm leading-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid dash:min-h-9.5",
                  direction === key ? "bg-primary-soft text-primary" : "text-foreground hover:bg-accent",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            id={`${ids}-amount`}
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={amount}
            maxLength={String(limits.amount).length}
            aria-invalid={negative || undefined}
            aria-describedby={negative ? `${ids}-negative` : undefined}
            onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))}
            className={cn(compactField, "min-w-0 flex-1")}
          />
        </div>
        {negative && (
          <span id={`${ids}-negative`} role="alert" className="text-[13px] leading-4.5 text-destructive">
            Saldo tidak bisa kurang dari 0. Kurangi jumlahnya, ya.
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${ids}-reason`} className={labelClass}>
          Alasan (wajib)
        </label>
        <textarea
          id={`${ids}-reason`}
          value={reason}
          maxLength={limits.reason}
          placeholder="Pembaca bisa membaca alasan ini di riwayatnya"
          onChange={(event) => setReason(event.target.value)}
          className={cn(compactField, "h-19 resize-y py-2.5 dash:h-19")}
        />
      </div>
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
        <dt className="text-text-secondary">Saldo sekarang</dt>
        <dd className="text-right tabular-nums">{formatCoins(reader.balance)}</dd>
        <dt className="font-semibold">Saldo setelah koreksi</dt>
        <dd aria-live="polite" className="text-right font-semibold tabular-nums">
          {negative ? "Tidak cukup" : formatCoins(after)}
        </dd>
      </dl>
      <p className="rounded-lg bg-info-soft px-3.5 py-3 text-[13px] leading-5 text-info">Koreksi dicatat sebagai transaksi baru dan tidak bisa dihapus.</p>
      {error && (
        <p role="alert" className="text-sm leading-5 text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2.5">
        <Dialog.Close render={<Button type="button" variant="outline" size="sm" className="dash:min-h-9 dash:px-3.5" />}>Batal</Dialog.Close>
        <Button type="submit" size="sm" disabled={!canSave || pending} aria-busy={pending} className="dash:min-h-9 dash:px-3.5">
          {pending ? "Menyimpan…" : "Simpan koreksi"}
        </Button>
      </div>
    </form>
  );
}
