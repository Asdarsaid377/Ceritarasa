"use client";

import { CircleAlert, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { confirmAgeAction } from "@/actions/readers";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type Props = {
  appName: string;
  tagline: string;
  gateText: string;
  // Sudah ada sesi (anonim lama atau owner) — cukup catat konfirmasi, tidak membuat sesi baru
  hasSession: boolean;
};

type GateStatus = { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string } | { kind: "exit" };

// Gerbang usia. Referensi: canvas → GerbangUsia, GerbangKeluar.
// Konten aplikasi tidak dikirim server selama gerbang ini tampil (lihat ReaderShell).
export function AgeGate({ appName, tagline, gateText, hasSession }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<GateStatus>({ kind: "idle" });
  const isLoading = status.kind === "loading";

  async function handleConfirm(): Promise<void> {
    if (isLoading) return;
    setStatus({ kind: "loading" });
    try {
      if (!hasSession) {
        const { error } = await authClient.signIn.anonymous();
        if (error) {
          setStatus({ kind: "error", message: "Gagal memulai sesi. Coba lagi sebentar lagi." });
          return;
        }
      }
      const result = await confirmAgeAction();
      if (!result.success) {
        setStatus({ kind: "error", message: result.error });
        return;
      }
      // Status tetap "loading" sampai server merender ulang tanpa gerbang
      router.refresh();
    } catch (error) {
      console.error("[AgeGate]", error);
      setStatus({ kind: "error", message: "Gagal tersambung. Periksa koneksi internet, lalu coba lagi." });
    }
  }

  if (status.kind === "exit") {
    return (
      <main className="flex flex-1 flex-col justify-center gap-4 px-7 py-12">
        <h1 className="font-serif text-[32px] leading-10 font-semibold text-balance">Terima kasih sudah jujur.</h1>
        <p className="text-base leading-6 text-pretty text-text-secondary">
          {appName} hanya untuk pembaca berusia 18 tahun ke atas. Kamu bisa menutup halaman ini sekarang.
        </p>
        <Button variant="ghost" className="mt-2 -ml-5 self-start" onClick={() => setStatus({ kind: "idle" })}>
          Salah pilih? Kembali
        </Button>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-primary text-primary-foreground">
      <div className="flex min-h-70 flex-1 flex-col justify-end gap-4 px-7 pt-12 pb-10">
        <h1 className="font-serif text-[52px] leading-[58px] font-medium tracking-[-0.02em] wrap-anywhere">
          {appName}
        </h1>
        {tagline && <p className="font-serif text-xl leading-[30px] italic text-pretty">{tagline}</p>}
      </div>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-gate-title"
        aria-describedby="age-gate-text"
        className="flex flex-col gap-6 rounded-t-2xl bg-popover px-6 pt-8 pb-7 text-popover-foreground"
      >
        <div className="flex flex-col gap-2.5">
          <h2 id="age-gate-title" className="text-xl leading-7 font-semibold">
            Khusus pembaca 18+
          </h2>
          <p id="age-gate-text" className="text-base leading-6 whitespace-pre-line text-pretty text-text-secondary">
            {gateText}
          </p>
        </div>
        {status.kind === "error" && (
          <div
            role="alert"
            className="flex gap-2 rounded-lg bg-destructive-soft px-3.5 py-3 text-sm leading-5 font-semibold text-destructive"
          >
            <CircleAlert aria-hidden="true" className="mt-px size-[18px] flex-none" />
            {status.message}
          </div>
        )}
        <div className="flex flex-col gap-3">
          <Button onClick={handleConfirm} disabled={isLoading} aria-busy={isLoading || undefined}>
            {isLoading && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
            Saya 18 tahun ke atas
          </Button>
          <Button variant="outline" disabled={isLoading} onClick={() => setStatus({ kind: "exit" })}>
            Keluar
          </Button>
        </div>
      </section>
    </main>
  );
}
