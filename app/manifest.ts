import type { MetadataRoute } from "next";

import { getAppIdentity } from "@/lib/data/settings";

// Manifest PWA (feature 21). Nama & deskripsi dari Pengaturan; warna = token --primary / --background
// (context/ui-tokens.md). Ikon aplikasi menyusul setelah ada desainnya — tanpa ikon 192/512 px,
// browser belum menawarkan "Tambahkan ke layar utama".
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
  };
}
