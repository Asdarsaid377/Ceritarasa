"use client";

import { House, Library, Search, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { isCommentsPath } from "@/components/reader/ReaderHeader";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/jelajah", label: "Jelajah", icon: Search },
  { href: "/rak", label: "Rak", icon: Library },
  { href: "/dompet", label: "Dompet", icon: Wallet },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

// Navigasi bawah aplikasi pembaca. Referensi: canvas → Beranda (nav sticky bawah).
export function BottomNav() {
  const pathname = usePathname();
  // Ruang baca layar penuh & halaman komentar (fokus menulis) tanpa navigasi bawah
  if (pathname.startsWith("/baca/") || isCommentsPath(pathname)) return null;

  return (
    <nav
      aria-label="Navigasi utama"
      className="sticky bottom-0 z-10 flex border-t border-border bg-card px-1 pt-0.5 pb-[max(2px,env(safe-area-inset-bottom))]"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs leading-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active ? "text-primary" : "text-text-secondary",
            )}
          >
            <span
              className={cn("flex h-7 w-14 items-center justify-center rounded-full", active && "bg-primary-soft")}
            >
              <Icon aria-hidden="true" strokeWidth={1.8} className="size-[22px] flex-none" />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
