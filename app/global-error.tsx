"use client";

import { CloudOff } from "lucide-react";
import { useEffect } from "react";

import { PageNotice } from "@/components/reader/PageNotice";
import { Button } from "@/components/ui/button";

import "./globals.css";

type Props = {
  error: unknown;
  retry: () => void;
};

// Galat di root layout: menggantikan seluruh dokumen, jadi wajib <html>/<body> sendiri dan impor globals.css.
// Tidak bisa export metadata → pakai <title> React. Nama aplikasi tidak tersedia di sini (settings ada di DB).
export default function GlobalError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-surface-secondary text-foreground">
        <title>Terjadi gangguan</title>
        <main className="mx-auto flex w-full max-w-120 flex-1 flex-col bg-background ring-1 ring-border">
          <PageNotice icon={CloudOff} title="Aplikasi belum bisa dibuka" text="Ada gangguan di server kami. Coba lagi sebentar lagi.">
            <Button className="hover:bg-primary-hover" onClick={() => retry()}>
              Coba lagi
            </Button>
          </PageNotice>
        </main>
      </body>
    </html>
  );
}
