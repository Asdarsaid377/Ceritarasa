"use client";

import { CircleDollarSign, Plus } from "lucide-react";
import { useId, useOptimistic, useRef, useState, useTransition, type FormEvent } from "react";

import { movePackageAction, savePackageAction, setPackageActiveAction } from "@/actions/packages";
import { OrderButtons } from "@/components/dashboard/OrderButtons";
import { compactField } from "@/components/dashboard/RangeFilter";
import { PanelFooter, PanelHeader, SidePanel } from "@/components/dashboard/SidePanel";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { AdminPackage } from "@/lib/data/coins";
import { cn, formatCoins, formatNumber, formatRupiah } from "@/lib/utils";

type Limits = { coins: number; price: number; label: number };

type Props = { packages: AdminPackage[]; typicalPrice: number | null; limits: Limits };

type Target = "new" | AdminPackage;

const compactButton = "dash:min-h-9 dash:px-3.5";

function perCoin(priceIdr: number, totalCoins: number): string {
  return totalCoins > 0 && priceIdr > 0 ? `≈ ${formatRupiah(Math.round(priceIdr / totalCoins))}` : "Belum bisa dihitung";
}

// Halaman Paket koin dashboard. Referensi: canvas → DashPaket, DashPaketForm, DashPaketKosong.
export function PackageManager({ packages, typicalPrice, limits }: Props) {
  const [target, setTarget] = useState<Target | null>(null);
  const [lastTarget, setLastTarget] = useState<Target>("new");
  const [rowError, setRowError] = useState<string | null>(null);
  const [moving, startMove] = useTransition();
  const [, startToggle] = useTransition();
  const [activeMap, setActive] = useOptimistic(
    new Map(packages.map((pkg) => [pkg.id, pkg.active])),
    (current: Map<string, boolean>, change: { id: string; active: boolean }) => new Map(current).set(change.id, change.active),
  );

  // Warna "hemat" untuk paket aktif dengan harga per koin termurah — sama dengan Dompet pembaca
  const rate = (pkg: AdminPackage) => pkg.priceIdr / (pkg.coins + pkg.bonus);
  const cheapestId = packages
    .filter((pkg) => pkg.active)
    .reduce<AdminPackage | null>((best, pkg) => (!best || rate(pkg) < rate(best) ? pkg : best), null)?.id;

  function open(next: Target) {
    setLastTarget(next);
    setTarget(next);
  }

  function move(id: string, direction: "up" | "down") {
    setRowError(null);
    startMove(async () => {
      const result = await movePackageAction({ id, direction });
      if (!result.success) setRowError(result.error);
    });
  }

  function toggle(pkg: AdminPackage, active: boolean) {
    setRowError(null);
    startToggle(async () => {
      setActive({ id: pkg.id, active });
      const result = await setPackageActiveAction({ id: pkg.id, active });
      if (!result.success) setRowError(result.error);
    });
  }

  const current = target ?? lastTarget;
  const formPackage = current === "new" ? null : current;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl leading-8 font-semibold">Paket koin</h1>
        {packages.length > 0 && (
          <Button size="sm" className={compactButton} onClick={() => open("new")}>
            <Plus aria-hidden="true" strokeWidth={1.8} />
            Tambah paket
          </Button>
        )}
      </div>

      {rowError && (
        <p role="alert" className="text-sm leading-5 text-destructive">
          {rowError}
        </p>
      )}

      {packages.length === 0 ? (
        <div className="flex min-h-105 flex-1 rounded-xl border border-border bg-card text-base leading-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
            <CircleDollarSign aria-hidden="true" strokeWidth={1.8} className="size-11 text-primary" />
            <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">Belum ada paket koin</h2>
            <p className="mb-3 max-w-[20em] text-balance text-text-secondary">Pembaca baru bisa mengisi koin setelah ada satu paket aktif.</p>
            <Button onClick={() => open("new")}>Tambah paket</Button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table aria-busy={moving} className="w-full min-w-250 border-separate border-spacing-0 text-sm leading-5">
            <thead>
              <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
                <th scope="col" className="w-[13%] border-b border-border py-3 pr-4 pl-5 font-semibold">Urutan</th>
                <th scope="col" className="w-[10%] border-b border-border py-3 pr-4 font-semibold">Koin</th>
                <th scope="col" className="w-[13%] border-b border-border py-3 pr-4 font-semibold">Bonus</th>
                <th scope="col" className="w-[13%] border-b border-border py-3 pr-4 font-semibold">Harga</th>
                <th scope="col" className="w-[15%] border-b border-border py-3 pr-4 font-semibold">Harga per koin</th>
                <th scope="col" className="w-[15%] border-b border-border py-3 pr-4 font-semibold">Label</th>
                <th scope="col" className="w-[9%] border-b border-border py-3 pr-4 font-semibold">Aktif</th>
                <th scope="col" className="w-[12%] border-b border-border py-3 pr-5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg, index) => {
                const border = index < packages.length - 1 ? "border-b border-border" : "";
                const name = `paket ${formatNumber(pkg.coins)} koin`;
                return (
                  <tr key={pkg.id}>
                    <td className={cn("py-3 pr-4 pl-5", border)}>
                      <OrderButtons position={index} total={packages.length} label={name} disabled={moving} onMove={(direction) => move(pkg.id, direction)} />
                    </td>
                    <th scope="row" className={cn("py-3 pr-4 text-left font-semibold text-foreground tabular-nums", border)}>
                      {formatNumber(pkg.coins)}
                    </th>
                    <td className={cn("py-3 pr-4 tabular-nums", border)}>{pkg.bonus > 0 ? `+${formatNumber(pkg.bonus)}` : "Tanpa bonus"}</td>
                    <td className={cn("py-3 pr-4 tabular-nums", border)}>{formatRupiah(pkg.priceIdr)}</td>
                    <td className={cn("py-3 pr-4 tabular-nums", border)}>{perCoin(pkg.priceIdr, pkg.coins + pkg.bonus)}</td>
                    <td className={cn("py-3 pr-4", border)}>
                      {pkg.label ? (
                        <span
                          className={cn(
                            "inline-flex h-6 items-center rounded-sm px-2 text-xs leading-4 font-semibold",
                            pkg.id === cheapestId ? "bg-success-soft text-success" : "bg-primary-soft text-primary",
                          )}
                        >
                          {pkg.label}
                        </span>
                      ) : (
                        <span className="text-text-secondary">Tanpa label</span>
                      )}
                    </td>
                    <td className={cn("py-3 pr-4", border)}>
                      <Switch
                        checked={activeMap.get(pkg.id) ?? pkg.active}
                        onCheckedChange={(value) => toggle(pkg, value)}
                        aria-label={`Aktifkan ${name}`}
                      />
                    </td>
                    <td className={cn("py-3 pr-5", border)}>
                      <div className="flex justify-end">
                        <Button variant="ghost" size="xs" className="min-h-9 px-2.5 py-1.5" aria-label={`Ubah ${name}`} onClick={() => open(pkg)}>
                          Ubah
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <SidePanel open={target !== null} onClose={() => setTarget(null)} width="narrow">
        <PackageForm key={formPackage?.id ?? "new"} pkg={formPackage} typicalPrice={typicalPrice} limits={limits} onDone={() => setTarget(null)} />
      </SidePanel>
    </>
  );
}

// Isian angka: hanya digit, harga ditampilkan dengan pemisah ribuan ("89.000").
const digits = (text: string) => text.replace(/\D/g, "");
const toNumber = (text: string) => (text === "" ? 0 : Number.parseInt(text, 10));

function PackageForm({
  pkg,
  typicalPrice,
  limits,
  onDone,
}: {
  pkg: AdminPackage | null;
  typicalPrice: number | null;
  limits: Limits;
  onDone: () => void;
}) {
  const ids = useId();
  const [coins, setCoins] = useState(pkg ? String(pkg.coins) : "");
  const [bonus, setBonus] = useState(pkg ? String(pkg.bonus) : "0");
  const [price, setPrice] = useState(pkg ? String(pkg.priceIdr) : "");
  const [label, setLabel] = useState(pkg?.label ?? "");
  const [active, setActive] = useState(pkg?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);

  const total = toNumber(coins) + toNumber(bonus);
  const priceIdr = toNumber(price);
  const chapters = typicalPrice && total > 0 ? `${formatNumber(Math.floor(total / typicalPrice))} bab` : "Belum bisa dihitung";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await savePackageAction({ id: pkg?.id ?? null, coins: toNumber(coins), bonus: toNumber(bonus), priceIdr, label, active });
      if (result.success) onDone();
      else setError(result.error);
    } catch {
      setError("Paket gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(false);
    }
  }

  const labelClass = "text-sm leading-5 font-semibold";
  const hint = "text-[13px] leading-4.5 text-text-secondary";
  const maxDigits = (max: number) => String(max).length;

  return (
    <form onSubmit={onSubmit} noValidate className="flex h-full min-h-0 flex-col">
      <PanelHeader title={pkg ? "Ubah paket koin" : "Tambah paket koin"} />
      <div className="flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto px-6 py-5">
        <div className="grid grid-cols-2 gap-4.5">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`${ids}-coins`} className={labelClass}>
              Jumlah koin
            </label>
            <input
              id={`${ids}-coins`}
              type="text"
              inputMode="numeric"
              value={coins}
              maxLength={maxDigits(limits.coins)}
              onChange={(event) => setCoins(digits(event.target.value))}
              className={cn(compactField, "w-full")}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`${ids}-bonus`} className={labelClass}>
              Bonus koin
            </label>
            <input
              id={`${ids}-bonus`}
              type="text"
              inputMode="numeric"
              value={bonus}
              maxLength={maxDigits(limits.coins)}
              aria-describedby={`${ids}-bonus-hint`}
              onChange={(event) => setBonus(digits(event.target.value))}
              className={cn(compactField, "w-full")}
            />
            <span id={`${ids}-bonus-hint`} className={hint}>
              0 berarti tanpa bonus
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-price`} className={labelClass}>
            Harga
          </label>
          <div className="relative">
            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
              Rp
            </span>
            <input
              id={`${ids}-price`}
              type="text"
              inputMode="numeric"
              value={price === "" ? "" : formatNumber(priceIdr)}
              onChange={(event) => setPrice(digits(event.target.value).slice(0, maxDigits(limits.price)))}
              className={cn(compactField, "w-full pl-9")}
            />
          </div>
        </div>
        <div aria-live="polite" className="grid grid-cols-3 gap-3 rounded-lg bg-surface-secondary px-4 py-3.5">
          <div>
            <div className={hint}>Pembaca menerima</div>
            <div className="text-base leading-6 font-semibold">{formatCoins(total)}</div>
          </div>
          <div>
            <div className={hint}>Harga per koin</div>
            <div className="text-base leading-6 font-semibold">{perCoin(priceIdr, total)}</div>
          </div>
          <div>
            <div className={hint}>Cukup untuk</div>
            <div className="text-base leading-6 font-semibold">{chapters}</div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-label`} className={labelClass}>
            Label
          </label>
          <input
            id={`${ids}-label`}
            type="text"
            value={label}
            maxLength={limits.label}
            placeholder="Contoh: Populer"
            aria-describedby={`${ids}-label-hint`}
            onChange={(event) => setLabel(event.target.value)}
            className={cn(compactField, "w-full")}
          />
          <span id={`${ids}-label-hint`} className={hint}>
            Boleh dikosongkan. Pakai paling banyak di dua paket supaya tetap berarti.
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span>
            <span id={`${ids}-active`} className={cn(labelClass, "block")}>
              Aktif
            </span>
            <span className={hint}>Paket nonaktif tidak muncul di Dompet pembaca</span>
          </span>
          <Switch checked={active} onCheckedChange={(value) => setActive(value)} aria-labelledby={`${ids}-active`} />
        </div>
      </div>
      <PanelFooter error={error} pending={pending} canSave={toNumber(coins) > 0 && priceIdr > 0} />
    </form>
  );
}
