"use client";

import { Plus, RectangleHorizontal } from "lucide-react";
import { useId, useOptimistic, useRef, useState, useTransition, type FormEvent } from "react";

import { moveHomeItemAction, saveBannerAction, setHomeItemVisibilityAction } from "@/actions/home";
import { OrderButtons } from "@/components/dashboard/OrderButtons";
import { compactField } from "@/components/dashboard/RangeFilter";
import { PanelFooter, PanelHeader, SidePanel } from "@/components/dashboard/SidePanel";
import { BannerCardContent, bannerCardClass } from "@/components/reader/BannerCarousel";
import { NovelCover } from "@/components/reader/NovelCover";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { AdminBanner, HomeNovelOption } from "@/lib/data/home";
import { cn } from "@/lib/utils";

type Props = { banners: AdminBanner[]; novels: HomeNovelOption[]; textMax: number };

type Target = "new" | AdminBanner;

const compactButton = "dash:min-h-9 dash:px-3.5";

// Halaman Banner dashboard. Referensi: canvas → DashBanner, DashBannerForm, DashBannerKosong.
export function BannerManager({ banners, novels, textMax }: Props) {
  const [target, setTarget] = useState<Target | null>(null);
  const [lastTarget, setLastTarget] = useState<Target>("new");
  const [rowError, setRowError] = useState<string | null>(null);
  const [moving, startMove] = useTransition();
  const [, startToggle] = useTransition();
  const [visibleMap, setVisible] = useOptimistic(
    new Map(banners.map((banner) => [banner.id, banner.visible])),
    (current: Map<string, boolean>, change: { id: string; visible: boolean }) => new Map(current).set(change.id, change.visible),
  );
  const novelsById = new Map(novels.map((novel) => [novel.id, novel]));

  function open(next: Target) {
    setLastTarget(next);
    setTarget(next);
  }

  function move(id: string, direction: "up" | "down") {
    setRowError(null);
    startMove(async () => {
      const result = await moveHomeItemAction({ kind: "banner", id, direction });
      if (!result.success) setRowError(result.error);
    });
  }

  function toggle(banner: AdminBanner, visible: boolean) {
    setRowError(null);
    startToggle(async () => {
      setVisible({ id: banner.id, visible });
      const result = await setHomeItemVisibilityAction({ kind: "banner", id: banner.id, visible });
      if (!result.success) setRowError(result.error);
    });
  }

  const current = target ?? lastTarget;
  const formBanner = current === "new" ? null : current;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl leading-8 font-semibold">Banner</h1>
        {banners.length > 0 && (
          <Button size="sm" className={compactButton} onClick={() => open("new")} disabled={novels.length === 0}>
            <Plus aria-hidden="true" strokeWidth={1.8} />
            Tambah banner
          </Button>
        )}
      </div>

      {rowError && (
        <p role="alert" className="text-sm leading-5 text-destructive">
          {rowError}
        </p>
      )}

      {banners.length === 0 ? (
        <div className="flex min-h-105 flex-1 rounded-xl border border-border bg-card text-base leading-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
            <RectangleHorizontal aria-hidden="true" strokeWidth={1.8} className="size-11 text-primary" />
            <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">Belum ada banner</h2>
            <p className="mb-3 max-w-[20em] text-balance text-text-secondary">
              {novels.length === 0
                ? "Tambahkan novel dulu, lalu angkat salah satunya di banner Beranda."
                : "Beranda tetap jalan tanpa banner. Tambahkan satu untuk mengangkat novel pilihan."}
            </p>
            {novels.length > 0 && <Button onClick={() => open("new")}>Tambah banner</Button>}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table aria-busy={moving} className="w-full min-w-225 border-separate border-spacing-0 text-sm leading-5">
            <thead>
              <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
                <th scope="col" className="w-[14%] border-b border-border py-3 pr-4 pl-5 font-semibold">Urutan</th>
                <th scope="col" className="w-[7%] border-b border-border py-3 pr-4 font-semibold">Sampul</th>
                <th scope="col" className="w-[23%] border-b border-border py-3 pr-4 font-semibold">Novel</th>
                <th scope="col" className="w-[36%] border-b border-border py-3 pr-4 font-semibold">Judul dan ajakan</th>
                <th scope="col" className="w-[9%] border-b border-border py-3 pr-4 font-semibold">Tampil</th>
                <th scope="col" className="w-[11%] border-b border-border py-3 pr-5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {banners.map((banner, index) => {
                const border = index < banners.length - 1 ? "border-b border-border" : "";
                const novel = novelsById.get(banner.novelId);
                return (
                  <tr key={banner.id}>
                    <td className={cn("py-3 pr-4 pl-5", border)}>
                      <OrderButtons position={index} total={banners.length} label={`banner ${banner.title}`} disabled={moving} onMove={(direction) => move(banner.id, direction)} />
                    </td>
                    <td className={cn("py-3 pr-4", border)}>
                      <span className="block w-9">
                        <NovelCover title={novel?.title ?? ""} coverPath={novel?.coverPath ?? null} size="mini" />
                      </span>
                    </td>
                    <td className={cn("py-3 pr-4", border)}>
                      {novel?.title}
                      {novel && !novel.visible && <span className="block text-[13px] leading-4.5 text-text-secondary">Novel tersembunyi</span>}
                    </td>
                    <th scope="row" className={cn("py-3 pr-4 text-left font-semibold text-foreground", border)}>
                      <div className="wrap-anywhere">{banner.title}</div>
                      <div className="text-[13px] leading-4.5 font-normal text-text-secondary wrap-anywhere">{banner.ctaText}</div>
                    </th>
                    <td className={cn("py-3 pr-4", border)}>
                      <Switch
                        checked={visibleMap.get(banner.id) ?? banner.visible}
                        onCheckedChange={(value) => toggle(banner, value)}
                        aria-label={`Tampilkan banner ${banner.title}`}
                      />
                    </td>
                    <td className={cn("py-3 pr-5", border)}>
                      <div className="flex justify-end">
                        <Button variant="ghost" size="xs" className="min-h-9 px-2.5 py-1.5" onClick={() => open(banner)}>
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

      <SidePanel open={target !== null} onClose={() => setTarget(null)}>
        <BannerForm
          key={formBanner?.id ?? "new"}
          banner={formBanner}
          novels={novels}
          textMax={textMax}
          onDone={() => setTarget(null)}
        />
      </SidePanel>
    </>
  );
}

function BannerForm({
  banner,
  novels,
  textMax,
  onDone,
}: {
  banner: AdminBanner | null;
  novels: HomeNovelOption[];
  textMax: number;
  onDone: () => void;
}) {
  const ids = useId();
  const [novelId, setNovelId] = useState(banner?.novelId ?? novels[0]?.id ?? "");
  const [title, setTitle] = useState(banner?.title ?? "");
  const [ctaText, setCtaText] = useState(banner?.ctaText ?? "");
  const [visible, setVisible] = useState(banner?.visible ?? true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);
  const novel = novels.find((item) => item.id === novelId);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await saveBannerAction({ id: banner?.id ?? null, novelId, title, ctaText, visible });
      if (result.success) onDone();
      else setError(result.error);
    } catch {
      setError("Banner gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(false);
    }
  }

  const label = "text-sm leading-5 font-semibold";
  const hint = "text-[13px] leading-4.5 text-text-secondary";

  return (
    <form onSubmit={onSubmit} noValidate className="flex h-full min-h-0 flex-col">
      <PanelHeader title={banner ? "Ubah banner" : "Tambah banner"} />
      <div className="flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto px-6 py-5">
        <div className="flex flex-col gap-2">
          <span className={label}>Pratinjau</span>
          <div className="rounded-lg bg-surface-secondary p-5">
            {novel && (
              <div aria-hidden="true" className={cn(bannerCardClass(0), "mx-auto w-86.5 max-w-full")}>
                <BannerCardContent banner={{ title: title || "Judul banner", ctaText, novel }} index={0} />
              </div>
            )}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-novel`} className={label}>
            Novel yang diangkat
          </label>
          <select id={`${ids}-novel`} value={novelId} onChange={(event) => setNovelId(event.target.value)} className={cn(compactField, "w-full")}>
            {novels.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
                {item.visible ? "" : " (tersembunyi)"}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-title`} className={label}>
            Judul banner
          </label>
          <input
            id={`${ids}-title`}
            type="text"
            value={title}
            maxLength={textMax}
            aria-describedby={`${ids}-title-hint`}
            onChange={(event) => setTitle(event.target.value)}
            className={cn(compactField, "w-full")}
          />
          <span id={`${ids}-title-hint`} className={cn(hint, "flex justify-between gap-3")}>
            <span>Jaga tetap berkelas. Banner terlihat oleh semua orang.</span>
            <span className="tabular-nums">
              {title.length}/{textMax}
            </span>
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-cta`} className={label}>
            Kalimat ajakan
          </label>
          <input
            id={`${ids}-cta`}
            type="text"
            value={ctaText}
            maxLength={textMax}
            aria-describedby={`${ids}-cta-hint`}
            onChange={(event) => setCtaText(event.target.value)}
            className={cn(compactField, "w-full")}
          />
          <span id={`${ids}-cta-hint`} className={cn(hint, "flex justify-end tabular-nums")}>
            {ctaText.length}/{textMax}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span>
            <span id={`${ids}-visible`} className={cn(label, "block")}>
              Tampil di Beranda
            </span>
            <span className={hint}>Banner yang disembunyikan tetap tersimpan</span>
          </span>
          <Switch checked={visible} onCheckedChange={(value) => setVisible(value)} aria-labelledby={`${ids}-visible`} />
        </div>
      </div>
      <PanelFooter error={error} pending={pending} canSave={title.trim() !== "" && novelId !== ""} />
    </form>
  );
}
