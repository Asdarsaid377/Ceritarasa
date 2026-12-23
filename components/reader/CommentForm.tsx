"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { createCommentAction } from "@/actions/comments";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Props = {
  novelId: string;
  defaultName: string;
  hasSession: boolean;
  nameMax: number;
  bodyMax: number;
};

const fieldClass =
  "w-full rounded-lg border border-input bg-card px-3.5 text-base leading-6 text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

// Form tulis komentar: nama yang ditampilkan + isi (dengan hitungan karakter). Komentar baru menunggu
// persetujuan dan langsung muncul di daftar untuk penulisnya. Referensi: canvas → Komentar, KomentarMenunggu.
export function CommentForm({ novelId, defaultName, hasSession, nameMax, bodyMax }: Props) {
  const router = useRouter();
  const nameId = useId();
  const bodyId = useId();
  const counterId = useId();
  const [name, setName] = useState(defaultName);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = name.trim() !== "" && body.trim() !== "" && !pending;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) return;
    setPending(true);
    setError(null);
    if (!hasSession) {
      const { error: signInError } = await authClient.signIn.anonymous();
      if (signInError) {
        setPending(false);
        setError("Komentar gagal dikirim. Coba lagi.");
        return;
      }
    }
    const result = await createCommentAction({ novelId, authorName: name, body });
    setPending(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setBody("");
    setSent(true);
    router.refresh();
  }

  return (
    <form aria-label="Tulis komentar" onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor={nameId} className="text-sm leading-5 font-semibold">
          Nama yang ditampilkan
        </label>
        <input
          id={nameId}
          type="text"
          autoComplete="nickname"
          maxLength={nameMax}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={cn(fieldClass, "h-12")}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={bodyId} className="text-sm leading-5 font-semibold">
          Komentarmu
        </label>
        <textarea
          id={bodyId}
          rows={4}
          maxLength={bodyMax}
          placeholder="Bagaimana ceritanya menurutmu?"
          aria-describedby={counterId}
          value={body}
          onChange={(event) => {
            setBody(event.target.value.slice(0, bodyMax));
            setSent(false);
          }}
          className={cn(fieldClass, "h-31 resize-y py-3")}
        />
        <div className="flex justify-between gap-4 text-[13px] leading-5 text-text-secondary">
          <span>Tampil setelah disetujui.</span>
          <span id={counterId} className={cn("tabular-nums", body.length >= bodyMax && "text-destructive")}>
            {body.length}/{bodyMax}
          </span>
        </div>
      </div>
      <Button type="submit" disabled={!ready} aria-busy={pending} className="w-full">
        {pending ? "Mengirim…" : "Kirim komentar"}
      </Button>
      {sent && (
        <p
          role="status"
          className="flex items-center gap-2.5 rounded-lg bg-success-soft px-3.5 py-3 text-sm leading-5 font-semibold text-success"
        >
          <Check aria-hidden="true" strokeWidth={1.8} className="size-5 flex-none" />
          Terima kasih, komentarmu sudah terkirim.
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg bg-destructive-soft px-3.5 py-3 text-sm leading-5 font-semibold text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
