import "server-only";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { auth, type AuthSession } from "@/lib/auth";

export type SessionUser = AuthSession["user"];

// Satu kali baca sesi per request, walau dipanggil dari banyak component.
// Catatan Cache Components: fungsi ini membaca headers(), jadi pemanggilnya wajib berada di dalam <Suspense>.
const getSession = cache(async (): Promise<AuthSession | null> => {
  // headers() di luar try: saat prerender Next sengaja menolak promise ini dan error itu harus diteruskan ke Next
  const requestHeaders = await headers();
  try {
    return await auth.api.getSession({ headers: requestHeaders });
  } catch (error) {
    console.error("[session.getSession]", error);
    throw new Error("Sesi tidak bisa dibaca");
  }
});

// Pembaca saat ini (anonim, terdaftar, atau owner), atau null bila belum ada sesi.
export async function getReader(): Promise<SessionUser | null> {
  const session = await getSession();
  return session?.user ?? null;
}

// Untuk halaman & Server Action pembaca. Tanpa sesi → kembali ke beranda (gerbang usia, feature 04).
export async function requireReader(): Promise<SessionUser> {
  const reader = await getReader();
  if (!reader) {
    redirect("/");
  }
  return reader;
}

// Wajib di setiap halaman & Server Action dashboard. proxy.ts hanya lapisan kenyamanan.
// Tanpa sesi → login owner. Sesi pembaca (anonim/terdaftar) → 404, dashboard tidak diakui ada.
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getReader();
  if (!user) {
    redirect("/dashboard/login");
  }
  if (user.role !== "admin") {
    notFound();
  }
  return user;
}
