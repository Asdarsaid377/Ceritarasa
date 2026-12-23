"use client";

import { CircleAlert, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

type FormStatus = { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string; fieldsInvalid: boolean };

const ERROR_ID = "login-error";

function messageForStatus(status: number): { message: string; fieldsInvalid: boolean } {
  if (status === 401) {
    return { message: "Email atau kata sandi salah", fieldsInvalid: true };
  }
  if (status === 429) {
    return { message: "Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.", fieldsInvalid: false };
  }
  return { message: "Gagal masuk. Coba lagi sebentar lagi.", fieldsInvalid: false };
}

// Form login owner. Referensi desain: canvas Claude Design → DashLogin, DashLoginGalat, DashLoginHP.
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });

  const isLoading = status.kind === "loading";
  const fieldsInvalid = status.kind === "error" && status.fieldsInvalid;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isLoading) return;

    if (!email.trim() || !password) {
      setStatus({ kind: "error", message: "Isi email dan kata sandi dulu.", fieldsInvalid: true });
      return;
    }

    setStatus({ kind: "loading" });
    try {
      const { error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) {
        setStatus({ kind: "error", ...messageForStatus(error.status) });
        return;
      }
      // Status tetap "loading" sampai halaman dashboard terbuka
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("[LoginForm]", error);
      setStatus({ kind: "error", message: "Gagal masuk. Periksa koneksi internet, lalu coba lagi.", fieldsInvalid: false });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      {status.kind === "error" && (
        <div
          id={ERROR_ID}
          role="alert"
          className="flex gap-2 rounded-lg bg-destructive-soft px-3.5 py-3 text-sm leading-5 font-semibold text-destructive"
        >
          <CircleAlert aria-hidden="true" className="mt-px size-[18px] flex-none" />
          {status.message}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={fieldsInvalid || undefined}
          aria-describedby={status.kind === "error" ? ERROR_ID : undefined}
          disabled={isLoading}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="login-password">Kata sandi</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={fieldsInvalid || undefined}
          aria-describedby={status.kind === "error" ? ERROR_ID : undefined}
          disabled={isLoading}
        />
      </div>

      <Button type="submit" disabled={isLoading} aria-busy={isLoading || undefined}>
        {isLoading && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
        {isLoading ? "Masuk…" : "Masuk"}
      </Button>
    </form>
  );
}
