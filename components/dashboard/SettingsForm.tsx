"use client";

import { Check, X } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";

import { saveSettingsAction } from "@/actions/settings";
import { compactField } from "@/components/dashboard/RangeFilter";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { bundlePrice } from "@/lib/pricing";
import type { AppSettings } from "@/lib/settings";
import { cn, formatNumber } from "@/lib/utils";

type Limits = { appName: number; tagline: number; gateText: number; disclaimer: number; dailyBonus: number; bundleDiscount: number };

type Props = { settings: AppSettings; limits: Limits; typicalChapterPrice: number | null };

const labelClass = "text-sm leading-5 font-semibold";
const hintClass = "text-[13px] leading-4.5 text-text-secondary";
const compactButton = "dash:min-h-9 dash:px-3.5";
const digits = (text: string, max: number) => text.replace(/\D/g, "").slice(0, String(max).length);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4.5 rounded-xl border border-border bg-card px-6 pt-5 pb-6">
      <h2 className="text-base leading-6 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

// Halaman Pengaturan dashboard. Referensi: canvas → DashPengaturan, DashPengaturanSimpan.
export function SettingsForm({ settings, limits, typicalChapterPrice }: Props) {
  const ids = useId();
  const [appName, setAppName] = useState(settings.app_name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [gateEnabled, setGateEnabled] = useState(settings.age_gate_enabled);
  const [gateText, setGateText] = useState(settings.age_gate_text);
  const [disclaimer, setDisclaimer] = useState(settings.chapter_disclaimer);
  const [bonus, setBonus] = useState(String(settings.daily_bonus_coins));
  const [discount, setDiscount] = useState(String(settings.bundle_discount_percent));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);

  // Setiap perubahan menutup kabar "Tersimpan" (desain: kabar hanya untuk simpan terakhir)
  function edit<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setSaved(false);
    };
  }

  const bonusValue = bonus === "" ? 0 : Number.parseInt(bonus, 10);
  const discountValue = discount === "" ? 0 : Number.parseInt(discount, 10);
  const canSave = appName.trim() !== "" && gateText.trim() !== "" && bonus !== "" && discount !== "";

  const bonusHint =
    bonusValue === 0
      ? "Bonus harian dimatikan"
      : typicalChapterPrice
        ? `Pembaca butuh ${formatNumber(Math.ceil(typicalChapterPrice / bonusValue))} hari untuk membuka satu bab`
        : `Pembaca mendapat ${formatNumber(bonusValue)} koin setiap hari`;
  const sample = typicalChapterPrice ? 4 * typicalChapterPrice : 100;
  const discountHint =
    discountValue === 0
      ? "0% berarti bundel tidak ditawarkan"
      : discountValue > limits.bundleDiscount
        ? `Paling besar ${limits.bundleDiscount}%`
        : typicalChapterPrice
          ? `Contoh: 4 bab sisa dari ${formatNumber(sample)} menjadi ${formatNumber(bundlePrice(sample, discountValue))} koin`
          : `Contoh: ${formatNumber(sample)} koin menjadi ${formatNumber(bundlePrice(sample, discountValue))} koin`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current || !canSave) return;
    busyRef.current = true;
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      const result = await saveSettingsAction({
        app_name: appName,
        tagline,
        age_gate_enabled: gateEnabled,
        age_gate_text: gateText,
        chapter_disclaimer: disclaimer,
        daily_bonus_coins: bonusValue,
        bundle_discount_percent: discountValue,
      });
      if (result.success) setSaved(true);
      else setError(result.error);
    } catch {
      setError("Pengaturan gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(false);
    }
  }

  return (
    <form id={`${ids}-form`} onSubmit={onSubmit} noValidate className="contents">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl leading-8 font-semibold">Pengaturan</h1>
        <Button type="submit" size="sm" className={compactButton} disabled={!canSave || pending} aria-busy={pending}>
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm leading-5 text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-start gap-8">
        <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-5">
          <Section title="Identitas aplikasi">
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor={`${ids}-name`} className={labelClass}>
                Nama aplikasi
              </label>
              <input
                id={`${ids}-name`}
                type="text"
                value={appName}
                maxLength={limits.appName}
                onChange={(event) => edit(setAppName)(event.target.value)}
                className={cn(compactField, "w-full")}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor={`${ids}-tagline`} className={labelClass}>
                Slogan
              </label>
              <input
                id={`${ids}-tagline`}
                type="text"
                value={tagline}
                maxLength={limits.tagline}
                onChange={(event) => edit(setTagline)(event.target.value)}
                className={cn(compactField, "w-full")}
              />
            </div>
          </Section>

          <Section title="Gerbang usia">
            <div className="flex items-center justify-between gap-4">
              <span>
                <span id={`${ids}-gate`} className={cn(labelClass, "block")}>
                  Tampilkan gerbang usia
                </span>
                <span className={hintClass}>Pembaca menyatakan 18 tahun ke atas sebelum masuk</span>
              </span>
              <Switch checked={gateEnabled} onCheckedChange={(value) => edit(setGateEnabled)(value)} aria-labelledby={`${ids}-gate`} />
            </div>
            {!gateEnabled && (
              <p role="alert" className="rounded-lg bg-warning-soft px-3.5 py-3 font-semibold text-warning">
                Tanpa gerbang, novel 18+ terlihat oleh siapa saja yang membuka aplikasi.
              </p>
            )}
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor={`${ids}-gate-text`} className={labelClass}>
                Teks gerbang usia
              </label>
              <textarea
                id={`${ids}-gate-text`}
                value={gateText}
                maxLength={limits.gateText}
                onChange={(event) => edit(setGateText)(event.target.value)}
                className={cn(compactField, "h-21 resize-y py-2.5 dash:h-21")}
              />
            </div>
          </Section>

          <Section title="Akhir bab">
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor={`${ids}-disclaimer`} className={labelClass}>
                Disclaimer
              </label>
              <textarea
                id={`${ids}-disclaimer`}
                value={disclaimer}
                maxLength={limits.disclaimer}
                aria-describedby={`${ids}-disclaimer-hint`}
                onChange={(event) => edit(setDisclaimer)(event.target.value)}
                className={cn(compactField, "h-21 resize-y py-2.5 dash:h-21")}
              />
              <span id={`${ids}-disclaimer-hint`} className={hintClass}>
                Muncul di akhir setiap bab.
              </span>
            </div>
          </Section>

          <Section title="Koin">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-4.5">
              <div className="flex min-w-0 flex-col gap-1.5">
                <label htmlFor={`${ids}-bonus`} className={labelClass}>
                  Bonus harian
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    id={`${ids}-bonus`}
                    type="text"
                    inputMode="numeric"
                    value={bonus}
                    aria-describedby={`${ids}-bonus-hint`}
                    onChange={(event) => edit(setBonus)(digits(event.target.value, limits.dailyBonus))}
                    className={cn(compactField, "w-24")}
                  />
                  <span>koin per hari</span>
                </div>
                <span id={`${ids}-bonus-hint`} aria-live="polite" className={hintClass}>
                  {bonusHint}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-1.5">
                <label htmlFor={`${ids}-discount`} className={labelClass}>
                  Diskon bundel
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    id={`${ids}-discount`}
                    type="text"
                    inputMode="numeric"
                    value={discount}
                    aria-describedby={`${ids}-discount-hint`}
                    onChange={(event) => edit(setDiscount)(digits(event.target.value, limits.bundleDiscount))}
                    className={cn(compactField, "w-24")}
                  />
                  <span>%</span>
                </div>
                <span id={`${ids}-discount-hint`} aria-live="polite" className={cn(hintClass, discountValue > limits.bundleDiscount && "text-destructive")}>
                  {discountHint}
                </span>
              </div>
            </div>
          </Section>
        </div>

        <aside aria-label="Pratinjau" className="flex max-w-85 flex-[1_1_300px] flex-col gap-2.5">
          <h2 className="text-sm leading-5 font-semibold">Pratinjau gerbang usia</h2>
          {gateEnabled ? (
            <div className="overflow-hidden rounded-xl bg-primary text-primary-foreground">
              <div className="flex flex-col gap-3 px-6 pt-18 pb-7">
                <div className="font-serif text-[42px] leading-12 font-medium tracking-[-0.02em] wrap-anywhere">{appName}</div>
                {tagline && <div className="font-serif text-[17px] leading-[26px] italic wrap-anywhere">{tagline}</div>}
              </div>
              <div className="flex flex-col gap-3.5 rounded-t-[20px] bg-popover px-5 py-6 text-popover-foreground">
                <div>
                  <div className="mb-1 text-base leading-6 font-semibold">Khusus pembaca 18+</div>
                  <div className="whitespace-pre-line text-text-secondary wrap-anywhere">{gateText}</div>
                </div>
                <div aria-hidden="true" className="flex flex-col gap-2 text-center font-semibold">
                  <span className="rounded-lg bg-primary p-2.75 text-primary-foreground">Saya 18 tahun ke atas</span>
                  <span className="rounded-lg border border-input p-2.5">Keluar</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-surface-secondary px-5 py-8 text-center text-text-secondary">Pembaca langsung masuk ke Beranda.</div>
          )}
        </aside>
      </div>

      {saved && (
        <div
          role="status"
          className="fixed right-6 bottom-6 z-50 flex max-w-[calc(100%-48px)] items-center gap-3 rounded-lg bg-foreground py-2 pr-2 pl-4 font-semibold text-card shadow-toast"
        >
          <Check aria-hidden="true" strokeWidth={1.8} className="size-5 flex-none" />
          <span>Tersimpan. Aplikasi pembaca sudah diperbarui.</span>
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => setSaved(false)}
            className="flex size-9 flex-none items-center justify-center rounded-lg hover:bg-card/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <X aria-hidden="true" strokeWidth={1.8} className="size-4.5" />
          </button>
        </div>
      )}
    </form>
  );
}
