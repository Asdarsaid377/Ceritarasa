import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/dashboard/LoginForm";
import { getAppSettings } from "@/lib/data/settings";

export const metadata: Metadata = {
  title: "Masuk ke dashboard",
};

// Login owner. Referensi desain: canvas Claude Design → DashLogin, DashLoginGalat, DashLoginHP (lihat context/designs/README.md).
export default function DashboardLoginPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-surface-secondary px-4 py-10 text-foreground">
      <main className="flex w-full max-w-100 flex-col gap-6">
        <Suspense fallback={<div aria-hidden="true" className="h-12" />}>
          <AppName />
        </Suspense>
        <section className="flex flex-col gap-5 rounded-xl border border-border bg-card px-6 py-7 text-card-foreground">
          <h1 className="text-xl leading-7 font-semibold">Masuk ke dashboard</h1>
          <LoginForm />
        </section>
      </main>
    </div>
  );
}

// Nama aplikasi dari tabel settings (tidak ditulis mati). Jika gagal dimuat, ruangnya tetap dipakai agar layout tidak bergeser.
async function AppName() {
  const result = await getAppSettings();
  return (
    <p className="h-12 text-center font-serif text-[40px] leading-12 font-medium tracking-[-0.01em] text-primary">
      {result.success ? result.data.app_name : null}
    </p>
  );
}
