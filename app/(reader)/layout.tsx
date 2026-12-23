import { Suspense } from "react";

import { ReaderShell } from "@/components/reader/ReaderShell";

// Aplikasi pembaca: mobile-first, satu kolom ≈480px di tengah pada layar lebar.
// Referensi desain: canvas → Beranda, BerandaDesktop, GerbangUsia (lihat context/designs/README.md).
export default function ReaderLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col bg-surface-secondary text-foreground">
      <div className="mx-auto flex w-full max-w-120 flex-1 flex-col bg-background ring-1 ring-border">
        <Suspense fallback={null}>
          <ReaderShell>{children}</ReaderShell>
        </Suspense>
      </div>
    </div>
  );
}
