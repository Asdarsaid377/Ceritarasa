import type { MetadataRoute } from "next";

import { getAppIdentity } from "@/lib/data/settings";

// Manifest PWA (feature 21). Nama & deskripsi dari Pengaturan; warna = token --primary / --background
// (context/ui-tokens.md). Ikon = buku terbuka (tanpa huruf, karena nama aplikasi bisa diganti), dibuat dari
// token warna atas izin user; maskable punya zona aman 40% radius.
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const identity = await getAppIdentity();
  return {
    name: identity?.appName,
    short_name: identity?.appName,
    description: identity?.tagline || undefined,
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbf7f6",
    theme_color: "#7b2d4b",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
