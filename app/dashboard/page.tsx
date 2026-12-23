import { Suspense } from "react";

import { requireAdmin } from "@/lib/session";

// Placeholder feature 03 untuk verifikasi akses owner. Diganti halaman Ringkasan di feature 13.
export default function DashboardPage() {
  return (
    <main className="flex-1 bg-background p-8 text-foreground">
      <Suspense fallback={null}>
        <AdminPlaceholder />
      </Suspense>
    </main>
  );
}

async function AdminPlaceholder() {
  const admin = await requireAdmin();
  return <p>Dashboard — masuk sebagai {admin.email}</p>;
}
