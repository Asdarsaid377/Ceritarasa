"use client";

import { Tag } from "lucide-react";
import { useId, useRef, useState, useTransition, type KeyboardEvent } from "react";

import { moveGenreAction, saveGenreAction } from "@/actions/genres";
import { OrderButtons } from "@/components/dashboard/OrderButtons";
import { compactField } from "@/components/dashboard/RangeFilter";
import { Button } from "@/components/ui/button";
import type { AdminGenre } from "@/lib/data/genres";
import { cn } from "@/lib/utils";

type Props = { genres: AdminGenre[]; nameMax: number };

const compactButton = "dash:min-h-9 dash:px-3.5";
const errorText = "text-[13px] leading-4.5 text-destructive";
const DUPLICATE = "Genre ini sudah ada.";

// Halaman Genre dashboard. Referensi: canvas → DashGenre (tambah di kartu atas, ganti nama langsung di baris).
export function GenreManager({ genres, nameMax }: Props) {
  const ids = useId();
  const [name, setName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [moving, startMove] = useTransition();
  const busyRef = useRef(false);

  // Cek nama kembar langsung saat mengetik (tanpa beda huruf besar/kecil); server tetap memeriksa ulang.
  const taken = (value: string, exceptId: string | null) =>
    genres.some((genre) => genre.id !== exceptId && genre.name.toLowerCase() === value.trim().toLowerCase());
  const duplicateNew = name.trim() !== "" && taken(name, null);

  async function add() {
    if (busyRef.current || name.trim() === "" || duplicateNew) return;
    busyRef.current = true;
    setAdding(true);
    setAddError(null);
    try {
      const result = await saveGenreAction({ id: null, name });
      if (result.success) setName("");
      else setAddError(result.error);
    } catch {
      setAddError("Genre gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setAdding(false);
    }
  }

  function move(id: string, direction: "up" | "down") {
    setRowError(null);
    startMove(async () => {
      const result = await moveGenreAction({ id, direction });
      if (!result.success) setRowError(result.error);
    });
  }

  return (
    <>
      <h1 className="text-2xl leading-8 font-semibold">Genre</h1>

      <div className="flex max-w-215 flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1.5 rounded-xl border border-border bg-card px-5 py-4">
          <label htmlFor={`${ids}-new`} className="text-sm leading-5 font-semibold">
            Tambah genre
          </label>
          <div className="flex gap-2.5">
            <input
              id={`${ids}-new`}
              type="text"
              value={name}
              maxLength={nameMax}
              placeholder="Nama genre baru"
              aria-invalid={duplicateNew || undefined}
              onChange={(event) => {
                setName(event.target.value);
                setAddError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void add();
                }
              }}
              className={cn(compactField, "min-w-0 flex-1")}
            />
            <Button size="sm" className={compactButton} disabled={name.trim() === "" || duplicateNew || adding} aria-busy={adding} onClick={() => void add()}>
              Tambah
            </Button>
          </div>
          {(duplicateNew || addError) && (
            <span role="alert" className={errorText}>
              {duplicateNew ? DUPLICATE : addError}
            </span>
          )}
        </div>

        {rowError && (
          <p role="alert" className="text-sm leading-5 text-destructive">
            {rowError}
          </p>
        )}

        {genres.length === 0 ? (
          <div className="flex min-h-105 flex-1 rounded-xl border border-border bg-card text-base leading-6">
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
              <Tag aria-hidden="true" strokeWidth={1.8} className="size-11 text-primary" />
              <h2 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance wrap-anywhere">Belum ada genre</h2>
              <p className="mb-3 max-w-[20em] text-balance text-text-secondary">
                Tulis nama genre pertama di kolom atas. Genre dipakai pembaca untuk menyaring di Jelajah.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table aria-busy={moving} className="w-full min-w-155 border-separate border-spacing-0 text-sm leading-5">
              <thead>
                <tr className="text-left text-[13px] leading-5 font-semibold text-text-secondary">
                  <th scope="col" className="w-[22%] border-b border-border py-3 pr-4 pl-5 font-semibold">Urutan</th>
                  <th scope="col" className="w-[40%] border-b border-border py-3 pr-4 font-semibold">Nama</th>
                  <th scope="col" className="w-[16%] border-b border-border py-3 pr-4 font-semibold">Dipakai</th>
                  <th scope="col" className="w-[22%] border-b border-border py-3 pr-5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {genres.map((genre, index) => (
                  <GenreRow
                    key={genre.id}
                    genre={genre}
                    position={index}
                    total={genres.length}
                    nameMax={nameMax}
                    editing={editing === genre.id}
                    moving={moving}
                    taken={(value) => taken(value, genre.id)}
                    onEdit={() => {
                      setRowError(null);
                      setEditing(genre.id);
                    }}
                    onClose={() => setEditing(null)}
                    onMove={(direction) => move(genre.id, direction)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

function GenreRow({
  genre,
  position,
  total,
  nameMax,
  editing,
  moving,
  taken,
  onEdit,
  onClose,
  onMove,
}: {
  genre: AdminGenre;
  position: number;
  total: number;
  nameMax: number;
  editing: boolean;
  moving: boolean;
  taken: (value: string) => boolean;
  onEdit: () => void;
  onClose: () => void;
  onMove: (direction: "up" | "down") => void;
}) {
  const [value, setValue] = useState(genre.name);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);
  const border = position < total - 1 ? "border-b border-border" : "";
  const duplicate = taken(value);
  const unchanged = value.trim() === genre.name;

  function start() {
    setValue(genre.name);
    setError(null);
    onEdit();
  }

  async function save() {
    if (busyRef.current || value.trim() === "" || duplicate) return;
    if (unchanged) return onClose();
    busyRef.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await saveGenreAction({ id: genre.id, name: value });
      if (result.success) onClose();
      else setError(result.error);
    } catch {
      setError("Genre gagal disimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      busyRef.current = false;
      setPending(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void save();
    } else if (event.key === "Escape") {
      onClose();
    }
  }

  return (
    <tr>
      <td className={cn("py-3 pr-4 pl-5", border)}>
        <OrderButtons position={position} total={total} label={`genre ${genre.name}`} disabled={moving} onMove={onMove} />
      </td>
      <th scope="row" className={cn("py-3 pr-4 text-left font-semibold text-foreground", border)}>
        {editing ? (
          <span className="flex flex-col gap-1">
            <input
              type="text"
              aria-label="Nama genre"
              value={value}
              maxLength={nameMax}
              autoFocus
              aria-invalid={duplicate || undefined}
              onChange={(event) => {
                setValue(event.target.value);
                setError(null);
              }}
              onKeyDown={onKeyDown}
              className={cn(compactField, "w-full font-normal")}
            />
            {(duplicate || error) && (
              <span role="alert" className={cn(errorText, "font-normal")}>
                {duplicate ? DUPLICATE : error}
              </span>
            )}
          </span>
        ) : (
          <span className="wrap-anywhere">{genre.name}</span>
        )}
      </th>
      <td className={cn("py-3 pr-4", border)}>{genre.novelCount} novel</td>
      <td className={cn("py-3 pr-5", border)}>
        <div className="flex justify-end gap-2">
          {editing ? (
            <>
              <Button variant="ghost" size="xs" className="min-h-9 px-2.5 py-1.5" onClick={onClose}>
                Batal
              </Button>
              <Button size="xs" className="min-h-9 px-2.5 py-1.5" disabled={value.trim() === "" || duplicate || pending} aria-busy={pending} onClick={() => void save()}>
                Simpan
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="xs" className="min-h-9 px-2.5 py-1.5" aria-label={`Ubah genre ${genre.name}`} onClick={start}>
              Ubah
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}
