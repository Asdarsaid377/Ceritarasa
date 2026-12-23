"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowLeftRight,
  BookOpen,
  ChartNoAxesColumn,
  Library,
  LogOut,
  Menu,
  MessageSquare,
  RectangleHorizontal,
  SlidersHorizontal,
  Tag,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ComponentType, type ReactNode } from "react";

import { CoinIcon } from "@/components/reader/CoinIcon";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Props = {
  appName: string;
  ownerName: string;
  pendingComments: number;
  children: ReactNode;
};

type NavItem = { href: string; label: string; icon: ComponentType<{ className?: string; strokeWidth?: number }> };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Ringkasan", icon: ChartNoAxesColumn },
  { href: "/dashboard/novel", label: "Novel", icon: BookOpen },
  { href: "/dashboard/banner", label: "Banner", icon: RectangleHorizontal },
  { href: "/dashboard/rak", label: "Rak beranda", icon: Library },
  { href: "/dashboard/genre", label: "Genre", icon: Tag },
  { href: "/dashboard/paket-koin", label: "Paket koin", icon: CoinIcon },
  { href: "/dashboard/pembaca", label: "Pembaca", icon: User },
  { href: "/dashboard/transaksi", label: "Transaksi", icon: ArrowLeftRight },
  { href: "/dashboard/komentar", label: "Komentar", icon: MessageSquare },
  { href: "/dashboard/pengaturan", label: "Pengaturan", icon: SlidersHorizontal },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

function SidebarContent({
  appName,
  ownerName,
  pendingComments,
  drawer,
  onNavigate,
}: Omit<Props, "children"> & { drawer: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  async function signOut() {
    setLeaving(true);
    await authClient.signOut();
    router.replace("/dashboard/login");
    router.refresh();
  }

  return (
    <>
      <div className="flex min-h-11 items-center justify-between pb-3 pl-3">
        <div>
          <p className="font-serif text-[22px] leading-7 font-semibold text-primary">{appName}</p>
          <p className="text-[13px] leading-4.5 text-text-secondary">Dashboard</p>
        </div>
        {drawer && (
          <Dialog.Close aria-label="Tutup menu" className={cn("flex size-11 items-center justify-center rounded-lg hover:bg-accent", focusRing)}>
            <X aria-hidden="true" strokeWidth={1.8} className="size-5.5" />
          </Dialog.Close>
        )}
      </div>
      <nav aria-label="Menu dashboard" className="flex flex-col gap-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm leading-5",
                drawer ? "min-h-11" : "min-h-10",
                active ? "bg-primary-soft font-semibold text-primary" : "font-medium text-foreground hover:bg-accent",
                focusRing,
              )}
            >
              <Icon aria-hidden="true" strokeWidth={1.8} className="size-5 flex-none" />
              <span className="min-w-0 flex-1">{label}</span>
              {href === "/dashboard/komentar" && pendingComments > 0 && (
                <span
                  aria-label={`${pendingComments} menunggu`}
                  className="inline-flex h-5 items-center rounded-sm bg-primary px-2 text-xs leading-4 font-semibold text-primary-foreground"
                >
                  {pendingComments}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-4">
        <div className="flex items-center gap-2.5 border-t border-border pt-3.5 pr-1 pl-3">
          <span className="min-w-0 flex-1 truncate text-sm leading-5 font-semibold">{ownerName}</span>
          <button
            type="button"
            onClick={signOut}
            disabled={leaving}
            className={cn(
              "inline-flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-sm leading-5 font-semibold text-foreground hover:bg-accent disabled:opacity-50",
              focusRing,
            )}
          >
            <LogOut aria-hidden="true" strokeWidth={1.8} className="size-4.5" />
            Keluar
          </button>
        </div>
      </div>
    </>
  );
}

// Kerangka dashboard: sidebar tetap (≥ 901px) atau bilah atas + drawer (HP).
// Referensi: canvas → DashRingkasan (sidebar), DashRingkasanHP, DashDrawerHP.
export function DashboardShell({ appName, ownerName, pendingComments, children }: Props) {
  const [open, setOpen] = useState(false);
  const shared = { appName, ownerName, pendingComments };

  return (
    <div className="flex min-h-dvh items-stretch bg-background text-sm leading-5 text-foreground">
      <aside className="hidden w-64 flex-none dash:block">
        <div className="sticky top-0 flex h-dvh flex-col overflow-y-auto border-r border-border bg-card px-3 pt-5 pb-4">
          <SidebarContent {...shared} drawer={false} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex min-h-15 items-center gap-1 border-b border-border bg-card pr-2 pl-1 dash:hidden">
          <button
            type="button"
            aria-label="Buka menu"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            className={cn("flex size-11 items-center justify-center rounded-lg hover:bg-accent", focusRing)}
          >
            <Menu aria-hidden="true" strokeWidth={1.8} className="size-5.5" />
          </button>
          <span className="font-serif text-xl leading-7 font-semibold text-primary">{appName}</span>
        </div>
        {children}
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-30 bg-foreground/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
          <Dialog.Popup
            aria-label="Menu"
            className="fixed inset-y-0 left-0 z-30 flex w-72 max-w-[84%] flex-col overflow-y-auto border-r border-border bg-card px-3 pt-5 pb-4 text-sm leading-5 text-foreground outline-none transition-transform duration-200 ease-out data-ending-style:-translate-x-full data-starting-style:-translate-x-full motion-reduce:transition-none"
          >
            <SidebarContent {...shared} drawer onNavigate={() => setOpen(false)} />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
