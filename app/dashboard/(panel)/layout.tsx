import { Suspense, type ReactNode } from "react";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getAppSettings } from "@/lib/data/settings";
import { countPendingComments } from "@/lib/data/stats";
import { requireAdmin } from "@/lib/session";

// Semua halaman dashboard kecuali login: wajib owner (requireAdmin) + kerangka sidebar/drawer.
// Setiap halaman & Server Action tetap memanggil requireAdmin() sendiri.
export default function DashboardPanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-dvh bg-background" />}>
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  );
}

async function AdminFrame({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const [settings, pendingComments] = await Promise.all([getAppSettings(), countPendingComments()]);
  return (
    <DashboardShell
      appName={settings.success ? settings.data.app_name : ""}
      ownerName={admin.name || admin.email}
      pendingComments={pendingComments}
    >
      {children}
    </DashboardShell>
  );
}
