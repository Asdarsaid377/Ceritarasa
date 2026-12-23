# Code Standards

Aturan implementasi dan konvensi untuk seluruh project. Claude Code wajib mengikuti ini di setiap session tanpa pengecualian. Tujuannya mencegah *pattern drift* antar session.

---

## Mindset Engineering

Claude Code di project ini beroperasi sebagai senior engineer:

- **Berpikir sebelum implement** — pahami apa yang dibangun dan kenapa, sebelum menulis satu baris pun
- **Baca context files dulu** — jangan berasumsi; verifikasi ke `architecture.md` dan `project-overview.md`
- **Scope itu sakral** — hanya build apa yang dibutuhkan feature saat ini. Jangan melebar meskipun terasa "membantu"
- **Setiap feature harus bisa diverifikasi** — kalau tidak bisa dites/dilihat langsung setelah implement, berarti belum selesai
- **Clean over clever** — kode sederhana yang bisa dibaca junior developer selalu lebih baik daripada abstraksi pintar
- **Satu hal dalam satu waktu** — selesaikan satu feature penuh sebelum menyentuh yang lain
- **Kegagalan itu normal** — bungkus operasi eksternal dengan try/catch, log kegagalannya, jangan biarkan satu kegagalan meruntuhkan semuanya

---

## TypeScript

- Strict mode aktif di `tsconfig.json` — tanpa pengecualian
- Dilarang `any` — pakai `unknown` lalu narrow type-nya
- Dilarang type assertion (`as SomeType`) kecuali benar-benar perlu dan diberi komentar alasannya
- Semua parameter fungsi dan return type diketik eksplisit
- Pakai `type` untuk object shape dan union; `interface` hanya untuk component props yang perlu di-extend
- Semua async function wajib punya error handling — jangan biarkan promise mengambang
- `const` by default; `let` hanya jika memang perlu reassignment
- Type database diturunkan dari schema Drizzle (`$inferSelect` / `$inferInsert`), bukan ditulis manual

---

## Konvensi Next.js (App Router)

- App Router only — tidak ada Pages Router
- Semua component adalah **Server Component by default**
- `"use client"` hanya jika component butuh:
  - `useState` / `useReducer` / `useEffect`
  - Browser API
  - Event listener
  - Library client-only
- Jangan menambahkan `"use client"` ke file layout kecuali benar-benar wajib
- Data fetching di Server Component — Client Component tidak fetch langsung (kecuali realtime subscription)
- Route handlers di `app/api/` — jangan taruh business logic langsung di route handler; delegasikan ke fungsi di `lib/` atau modul domain
- Server Actions di folder `actions/` — jangan definisikan Server Action inline di dalam component
- **API Next.js berubah antar versi** (caching, `cookies()`, `params` async, dsb.) — verifikasi ke dokumentasi resmi sebelum memakai API yang tidak 100% yakin

---

## Penamaan File dan Folder

- Folder: kebab-case — `job-details`, `user-settings`
- File component: PascalCase — `StatsBar.tsx`, `RecentActivity.tsx`
- File utility: camelCase — `formatDate.ts`, `posthogClient.ts`
- File API route: selalu `route.ts`
- File Server Action: camelCase — `profile.ts`, `jobs.ts`
- Satu component per file — jangan export beberapa component dari satu file
- Index/barrel file hanya di `components/ui/` — folder lain dilarang barrel export

---

## Struktur Component

Setiap component mengikuti urutan ini:

```typescript
"use client"; // hanya jika perlu

// 1. External imports
import { useState } from "react";

// 2. Internal imports
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/dashboard/StatsCard";

// 3. Type definitions
type Props = {
  jobId: string;
  matchScore: number;
};

// 4. Component
export function ComponentName({ jobId, matchScore }: Props) {
  // state
  // derived values
  // handlers
  // return JSX
}
```

- Named export selalu — dilarang default export untuk component (pengecualian: `page.tsx`, `layout.tsx`, dan file lain yang diwajibkan default export oleh Next.js)
- Type props didefinisikan tepat di atas component — bukan file terpisah, kecuali dipakai bersama
- Tanpa inline style — semua styling via kelas Tailwind memakai token dari `ui-tokens.md`

---

## API Route Handlers

```typescript
// app/api/example/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getReader } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const reader = await getReader();
    if (!reader) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    // validasi body (zod) → panggil fungsi domain → return hasil
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("[api/example]", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
```

- Bentuk response konsisten: `{ success: boolean, data?, error? }`
- Log error dengan prefix `[nama-route]` agar mudah dicari
- Jangan pernah mengembalikan raw error / stack trace ke client
- Validasi input dengan zod di boundary (route handler / server action), bukan di kedalaman logic

---

## Server Actions

- Selalu diawali `"use server"` di atas file
- Selalu cek auth di baris pertama: `requireReader()` untuk aksi pembaca, `requireAdmin()` untuk aksi dashboard
- ID pembaca diambil dari sesi, tidak pernah dari argumen yang dikirim client
- Return shape konsisten `{ success, data?, error? }` — jangan throw ke component
- Panggil `revalidatePath` / `revalidateTag` setelah mutasi yang mempengaruhi tampilan

---

## Angka, Uang, dan Tanggal

- Koin dan rupiah selalu `number` integer — dilarang float. Format tampilan lewat helper `formatCoins()` / `formatRupiah()` (`Intl.NumberFormat("id-ID")`)
- Semua perhitungan harga (rupiah per bab, bundel, biaya sisa) di `lib/pricing.ts` sebagai fungsi murni — mudah dites
- Tanggal "hari ini" untuk bonus harian memakai zona `Asia/Jakarta`, bukan zona server

## Testing

- Fungsi murni di `lib/pricing.ts` dan logika transaksi koin (`lib/data/coins.ts`) wajib punya test (Vitest). Transaksi koin dites terhadap database lokal: saldo kurang, ketukan ganda, bundel, bonus harian ganda
- UI diverifikasi manual di browser (mobile viewport untuk aplikasi pembaca)

## Error Handling & UX

- Jangan tampilkan raw error ke user — selalu pesan human-readable Bahasa Indonesia
- Setiap operasi async di UI punya 3 state: loading, success, error
- Setiap list punya empty state (lihat `ui-rules.md`)

---

## Git

- Commit message: bahasa Inggris, imperative — `add profile form validation`
- Satu commit = satu perubahan logis
- Jangan commit: `.env*` (kecuali `.env.example`), folder build, `node_modules`
