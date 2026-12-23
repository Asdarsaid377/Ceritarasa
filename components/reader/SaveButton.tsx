"use client";

import { Bookmark } from "lucide-react";
import { useState } from "react";

import { setNovelSavedAction } from "@/actions/library";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Props = {
  novelId: string;
  initialSaved: boolean;
  // false hanya bila gerbang usia dimatikan dan pembaca belum punya sesi
  hasSession: boolean;
  // "compact" = di samping tombol Baca; "primary" = tombol utama novel tanpa bab (Segera terbit)
  variant: "compact" | "primary";
};

// Tombol Simpan / Tersimpan (Rak saya). Referensi: canvas → DetailNovel, DetailSegera.
export function SaveButton({ novelId, initialSaved, hasSession, variant }: Props) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setPending(true);
    setError(null);
    if (!hasSession) {
      const { error: signInError } = await authClient.signIn.anonymous();
      if (signInError) {
        setPending(false);
        setError("Gagal menyimpan. Coba lagi.");
        return;
      }
    }
    const result = await setNovelSavedAction({ novelId, saved: !saved });
    setPending(false);
    if (result.success) setSaved(result.data.saved);
    else setError(result.error);
  }

  return (
    <>
      <Button
        variant={variant === "primary" ? "default" : "outline"}
        aria-pressed={saved}
        aria-busy={pending || undefined}
        disabled={pending}
        onClick={toggle}
        className={cn(variant === "primary" ? "w-full" : "flex-none px-4")}
      >
        <Bookmark aria-hidden="true" strokeWidth={1.8} className="size-5" fill={saved ? "currentColor" : "none"} />
        {saved ? "Tersimpan" : "Simpan"}
      </Button>
      {error && (
        <p role="alert" className="basis-full text-sm leading-5 text-destructive">
          {error}
        </p>
      )}
    </>
  );
}
