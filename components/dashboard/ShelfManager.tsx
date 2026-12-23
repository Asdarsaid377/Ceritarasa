"use client";

import { Library, Plus, X } from "lucide-react";
import { useId, useOptimistic, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { moveHomeItemAction, saveShelfAction, setHomeItemVisibilityAction } from "@/actions/home";
import { OrderButtons } from "@/components/dashboard/OrderButtons";
import { compactField } from "@/components/dashboard/RangeFilter";
import { PanelFooter, PanelHeader, SidePanel } from "@/components/dashboard/SidePanel";
import { NovelCover } from "@/components/reader/NovelCover";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { AdminShelf, HomeNovelOption } from "@/lib/data/home";
import { cn, formatNumber } from "@/lib/utils";

type Props = { shelves: AdminShelf[]; novels: HomeNovelOption[]; limits: { title: number; novels: number } };

type Target = "new" | AdminShelf;

const STATUS_LABEL: Record<HomeNovelOption["status"], string> = {
  ongoing: "Berlanjut",
  completed: "Tamat",
  coming_soon: "Segera terbit",
};

const compactButton = "dash:min-h-9 dash:px-3.5";

function novelMeta(novel: HomeNovelOption): string {
  return [novel.genreName, STATUS_LABEL[novel.status], novel.visible ? null : "Tersembunyi"].filter(Boolean).join(" · ");
}

// Halaman Rak beranda dashboard. Referensi: canvas → DashRakBeranda, DashRakForm, DashRakKosong.
export function ShelfManager({ shelves, novels, limits }: Props) {
  const [target, setTarget] = useState<Target | null>(null);
  const [lastTarget, setLastTarget] = useState<Target>("new");
  const [rowError, setRowError] = useState<string | null>(null);
  const [moving, startMove] = useTransition();
  const [, startToggle] = useTransition();
  const [visibleMap, setVisible] = useOptimistic(
    new Map(shelves.map((shelf) => [shelf.id, shelf.visible])),
    (current: Map<string, boolean>, change: { id: string; visible: boolean }) => new Map(current).set(change.id, change.visible),
  );

  function open(next: Target) {
    setLastTarget(next);
    setTarget(next);
  }

  function move(id: string, direction: "up" | "down") {
    setRowError(null);
    startMove(async () => {
      const result = await moveHomeItemAction({ kind: "shelf", id, direction });
      if (!result.success) setRowError(result.error);
    });
  }

  function toggle(shelf: AdminShelf, visible: boolean) {
    setRowError(null);
    startToggle(async () => {
      setVisible({ id: shelf.id, visible });
      const result = await setHomeItemVisibilityAction({ kind: "shelf", id: shelf.id, visible });
      if (!result.success) setRowError(result.error);
    });
  }

  const current = target ?? lastTarget;
  const formShelf = current === "new" ? null : current;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl leading-8 font-semibold">Rak beranda</h1>
        {shelves.length > 0 && (
          <Button size="sm" className={compactButton} onClick={() => open("new")}>
            <Plus aria-hidden="true" strokeWidth={1.8} />
            Tambah rak
          </Button>
        )}
      </div>

      {rowError && (
        <p role="alert" className="text-sm leading-5 text-destructive">
          {rowError}
        </p>
      )}

      {shelves.length === 0 ? (
        <div className="flex min-h-105 flex-1 rounded-xl border border-border bg-card text-base leading-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
            <Library aria-hidden="true" strokeWidth={1.8} className="size-11 text-primary" />
            <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">Belum ada rak</h2>
            <p className="mb-3 max-w-[20em] text-balance text-text-secondary">Beranda pembaca akan kosong sampai kamu membuat satu rak.</p>
            <Button onClick={() => open("new")}>Tambah rak</Button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table aria-busy={moving} className="w-full min-w-190 border-separate border-spacing-0 text-sm leading-5">
            <thead>
              <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
                <th scope="col" className="w-[18%] border-b border-border py-3 pr-4 pl-5 font-semibold">Urutan</th>
                <th scope="col" className="w-[38%] border-b border-border py-3 pr-4 font-semibold">Judul rak</th>
                <th scope="col" className="w-[18%] border-b border-border py-3 pr-4 font-semibold">Jumlah novel</th>
                <th scope="col" className="w-[13%] border-b border-border py-3 pr-4 font-semibold">Tampil</th>
                <th scope="col" className="w-[13%] border-b border-border py-3 pr-5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {shelves.map((shelf, index) => {
                const border = index < shelves.length - 1 ? "border-b border-border" : "";
                return (
                  <tr key={shelf.id}>
                    <td className={cn("py-3 pr-4 pl-5", border)}>
                      <OrderButtons position={index} total={shelves.length} label={`rak ${shelf.title}`} disabled={moving} onMove={(direction) => move(shelf.id, direction)} />
                    </td>
                    <th scope="row" className={cn("py-3 pr-4 text-left font-semibold text-foreground wrap-anywhere", border)}>
                      {shelf.title}
                    </th>
                    <td className={cn("py-3 pr-4", border)}>{formatNumber(shelf.novelIds.length)} novel</td>
                    <td className={cn("py-3 pr-4", border)}>
                      <Switch
                        checked={visibleMap.get(shelf.id) ?? shelf.visible}
                        onCheckedChange={(value) => toggle(shelf, value)}
                        aria-label={`Tampilkan rak ${shelf.title}`}
                      />
                    </td>
                    <td className={cn("py-3 pr-5", border)}>
                      <div className="flex justify-end">
                        <Button variant="ghost" size="xs" className="min-h-9 px-2.5 py-1.5" onClick={() => open(shelf)}>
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

      <SidePanel open={target !== null} onClose={() => setTarget(null)} width="wide">
        <ShelfForm key={formShelf?.id ?? "new"} shelf={formShelf} novels={novels} limits={limits} onDone={() => setTarget(null)} />
      </SidePanel>
    </>
  );
}

function NovelRow({ novel, children }: { novel: HomeNovelOption; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-t border-border py-2 pr-2 pl-3">
      <span className="w-7 flex-none">
        <NovelCover title={novel.title} coverPath={novel.coverPath} size="mini" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold wrap-anywhere">{novel.title}</span>
        <span className="text-[13px] leading-4.5 text-text-secondary">{novelMeta(novel)}</span>
      </span>
      {children}
    </li>
  );
}

function ShelfForm({
  shelf,
  novels,
  limits,
  onDone,
}: {
  shelf: AdminShelf | null;
  novels: HomeNovelOption[];
  limits: { title: number; novels: number };
  onDone: () => void;
}) {
  const ids = useId();
  const [title, setTitle] = useState(shelf?.title ?? "");
  const [novelIds, setNovelIds] = useState<string[]>(shelf?.novelIds ?? []);
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(shelf?.visible ?? true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);
  const byId = new Map(novels.map((novel) => [novel.id, novel]));
  const needle = query.trim().toLowerCase();
  const rest = novels.filter((novel) => !novelIds.includes(novel.id) && novel.title.toLowerCase().includes(needle));
  const full = novelIds.length >= limits.novels;

  function move(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= novelIds.length) return;
    const next = [...novelIds];
    [next[index], next[target]] = [next[target], next[index]];
    setNovelIds(next);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await saveShelfAction({ id: shelf?.id ?? null, title, novelIds, visible });
      if (result.success) onDone();
      else setError(result.error);
    } catch {
      setError("Rak gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(false);
    }
  }

  const label = "text-sm leading-5 font-semibold";
  const hint = "text-[13px] leading-4.5 text-text-secondary";

  return (
    <form onSubmit={onSubmit} noValidate className="flex h-full min-h-0 flex-col">
      <PanelHeader title={shelf ? "Ubah rak" : "Tambah rak"} />
      <div className="flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto px-6 py-5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${ids}-title`} className={label}>
            Judul rak
          </label>
          <input
            id={`${ids}-title`}
            type="text"
            value={title}
            maxLength={limits.title}
            onChange={(event) => setTitle(event.target.value)}
            className={cn(compactField, "w-full")}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <span id={`${ids}-content`} className={label}>
              Isi rak, sesuai urutan tampil
            </span>
            <span className={hint}>{formatNumber(novelIds.length)} novel</span>
          </div>
          <div className="overflow-hidden rounded-lg border border-border">
            {novelIds.length === 0 ? (
              <p className="p-5 text-center text-text-secondary">Rak ini masih kosong. Tambahkan novel dari daftar di bawah.</p>
            ) : (
              <ol aria-labelledby={`${ids}-content`} className="-mt-px">
                {novelIds.map((id, index) => {
                  const novel = byId.get(id);
                  if (!novel) return null;
                  return (
                    <NovelRow key={id} novel={novel}>
                      <OrderButtons position={index} total={novelIds.length} label={novel.title} onMove={(direction) => move(index, direction)} />
                      <button
                        type="button"
                        aria-label={`Keluarkan ${novel.title}`}
                        onClick={() => setNovelIds(novelIds.filter((item) => item !== id))}
                        className="flex size-9 items-center justify-center rounded-lg text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                      >
                        <X aria-hidden="true" strokeWidth={1.8} className="size-4.5" />
                      </button>
                    </NovelRow>
                  );
                })}
              </ol>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={`${ids}-search`} className={label}>
            Tambah novel
          </label>
          <input
            id={`${ids}-search`}
            type="search"
            value={query}
            placeholder="Cari judul novel"
            onChange={(event) => setQuery(event.target.value)}
            className={cn(compactField, "w-full")}
          />
          <div className="overflow-hidden rounded-lg border border-border">
            {rest.length === 0 ? (
              <p className="p-5 text-center text-text-secondary">{needle ? "Tidak ada novel yang cocok." : "Semua novel sudah ada di rak ini."}</p>
            ) : (
              <ul aria-label="Novel yang bisa ditambahkan" className="-mt-px">
                {rest.map((novel) => (
                  <NovelRow key={novel.id} novel={novel}>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      disabled={full}
                      aria-label={`Tambah ${novel.title}`}
                      onClick={() => setNovelIds([...novelIds, novel.id])}
                    >
                      Tambah
                    </Button>
                  </NovelRow>
                ))}
              </ul>
            )}
          </div>
          {full && <span className={hint}>Satu rak paling banyak {limits.novels} novel.</span>}
        </div>

        <div className="flex items-center justify-between gap-4">
          <span>
            <span id={`${ids}-visible`} className={cn(label, "block")}>
              Tampil di Beranda
            </span>
            <span className={hint}>Rak tanpa novel otomatis tidak tampil</span>
          </span>
          <Switch checked={visible} onCheckedChange={(value) => setVisible(value)} aria-labelledby={`${ids}-visible`} />
        </div>
      </div>
      <PanelFooter error={error} pending={pending} canSave={title.trim() !== ""} />
    </form>
  );
}
