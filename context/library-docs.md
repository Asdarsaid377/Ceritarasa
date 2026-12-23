# Library Docs

Catatan referensi library yang dipakai project ini. Tujuan file ini: mencegah Claude Code mengarang API dari training data yang usang.

**Aturan utama:** Jika kamu (Claude Code) tidak 100% yakin dengan sebuah API — signature-nya, nama package-nya, perilakunya di versi yang terpasang — **jangan menebak.** Cek `package.json` untuk versi terpasang, lalu baca dokumentasi resmi (via WebFetch/WebSearch bila tersedia) atau baca langsung type definition di `node_modules`.

---

## Area yang Paling Sering Berubah (WASPADA)

### Next.js
- `params` dan `searchParams` pada page: **async** di versi terbaru — harus di-`await`
- `cookies()` / `headers()`: async — harus di-`await`
- Perilaku caching berubah signifikan antar major version — verifikasi default caching pada versi terpasang sebelum mengandalkan asumsi
- Cek: https://nextjs.org/docs

### Tailwind CSS v4
- **Tidak ada** `tailwind.config.ts` untuk token — semua via `@theme` di CSS
- Setup: cukup `@import "tailwindcss";` di globals.css + plugin PostCSS `@tailwindcss/postcss`
- Sintaks lama v3 (`@tailwind base/components/utilities`) sudah tidak dipakai
- Cek: https://tailwindcss.com/docs

### Drizzle ORM + drizzle-kit
- Import driver sesuai paket terpasang (`drizzle-orm/postgres-js` untuk `postgres`); API `drizzle(...)` pernah berubah bentuk argumen — cek docs
- Workflow migration: `drizzle-kit generate` → `drizzle-kit migrate`. `push` hanya untuk eksperimen lokal
- Row lock: `.for("update")` pada query select di dalam `db.transaction` — verifikasi sintaks di versi terpasang
- `onConflictDoNothing({ target: [...] })` untuk insert idempoten
- Cek: https://orm.drizzle.team/docs

### Better Auth
- Handler Next.js: `toNextJsHandler(auth)` di `app/api/auth/[...all]/route.ts`; sesi di server: `auth.api.getSession({ headers: await headers() })`
- Plugin `nextCookies()` dibutuhkan agar Server Action bisa menulis cookie — cek urutan plugin di docs
- Plugin yang direncanakan: `anonymous` (+ hook `onLinkAccount` untuk memindahkan data), `admin` atau kolom `role` via `additionalFields`, `phoneNumber` (rilis tertutup)
- Schema tabel auth di-generate dengan CLI Better Auth — jangan tulis manual, regenerate saat menambah plugin
- Cek: https://www.better-auth.com/docs

### Next.js 16+
- `middleware.ts` diganti nama menjadi `proxy.ts` — cek versi terpasang sebelum membuat file
- File upload di Server Action: batas body default 1 MB → `experimental.serverActions.bodySizeLimit: "3mb"` di `next.config.ts` (sampul ≤ 2 MB)

### shadcn/ui
- Install per component via CLI (`npx shadcn@latest add button`) — bukan npm package monolitik
- Component hasil install adalah kode milik project — boleh dimodifikasi, dan modifikasi dicatat di `ui-registry.md`

---

## Catatan Per Library

> **TEMPLATE:** Setiap kali library baru ditambahkan ke project, tambahkan entry di sini: versi terpasang, pola pemakaian yang disepakati, dan jebakan (gotcha) yang ditemukan selama build.

Format entry: versi terpasang, pola pemakaian yang disepakati, dan gotcha yang ditemukan selama build.

### Next.js (16.5.3) + React (19.3.1)

- **Dipakai untuk:** seluruh aplikasi (App Router, Turbopack)
- **Pola standar di project ini:** `next.config.ts` dari scaffold mengaktifkan `cacheComponents: true` dan `partialPrefetching: true` — data dinamis harus mengikuti aturan Cache Components (`use cache` / `<Suspense>`); baca `node_modules/next/dist/docs/app/api-reference/config/next-config-js/cacheComponents.md` sebelum feature pertama yang fetch data
- **Gotcha:**
  - Dokumentasi resmi versi terpasang ada di `node_modules/next/dist/docs/` — rujuk ini sebelum memakai API (lihat `AGENTS.md`, file ini ditulis ulang otomatis oleh `next dev`)
  - React 19: context dipasang langsung `<MyContext value={…}>` (tanpa `.Provider`) — dipakai `ReadingRoom`
  - Type global `LayoutProps<"/">` / `PageProps<"/route">` di-generate ke `.next/types` → `npm run typecheck` menjalankan `next typegen` dulu
  - Validasi Instant Navigation (dev) mencatat "Error: Route … Could not validate that a segment …" bila layout tidak merender `children` (mis. gerbang usia). Itu insight, bukan galat build; opt-out per segmen: `export const instant = false` (docs: `messages/instant-navigation-validation.md`)
  - **Halaman yang pernah dikunjungi tetap di DOM (tersembunyi lewat React `<Activity>`)** saat navigasi client (Cache Components). Akibatnya: `document.querySelector` bisa menemukan elemen halaman lain → selalu cari di dalam ref milik komponen; `id` statis bisa ganda → pakai `useId()`; selector CSS `:has()` di layout ikut cocok dengan halaman tersembunyi; di Playwright pakai `:visible`. Efek di halaman tersembunyi dibersihkan (cleanup) dan dijalankan lagi saat kembali
  - Segmen page di-remount saat search params berubah — state input yang harus bertahan taruh di layout (lihat Jelajah)
  - File proxy: `proxy.ts` (docs: `app/api-reference/file-conventions/proxy.md`); `middleware.ts` sudah lama
  - `fs` dengan path dinamis (UPLOAD_DIR) memicu peringatan build "Dynamic filesystem access causes tracing of the whole project" → beri komentar `/*turbopackIgnore: true*/` pada argumen path (lihat `lib/storage.ts`)
  - Route handler: tipe konteks global `RouteContext<"/api/files/[...path]">` (dari typegen), `params` berupa Promise
  - `generateMetadata` di root layout + `app/manifest.ts` membaca DB lewat fungsi `"use cache"` (`getAppIdentity` di `lib/data/settings.ts`, `cacheTag("settings")` + `cacheLife`) — tanpa cache, metadata bisa memblokir prerender (docs: `api-reference/functions/generate-metadata.md` bagian *With Cache Components*). Simpan dari Server Action → `updateTag(tag)` (hanya boleh di Server Action); perubahan lewat SQL langsung tidak menyegarkan cache sampai `cacheLife` habis. `cacheLife` boleh dipanggil per cabang (hanya satu yang jalan)
  - `revalidatePath` tidak cukup untuk data `"use cache"` ber-tag — panggil `updateTag` juga

### Tailwind CSS (4.3.3)

- **Pola standar di project ini:** diproses lewat loader Turbopack `@tailwindcss/turbopack` (di `next.config.ts`), **bukan** `@tailwindcss/postcss` — tidak ada `postcss.config.*`
- **Gotcha:** token lewat `:root` + `@theme inline` (lihat `ui-tokens.md`). `outline-none` di v4 mengatur `--tw-outline-style: none`, sehingga `focus-visible:outline-2` saja tidak menampilkan garis — tambahkan `focus-visible:outline-solid`

### shadcn/ui (CLI 4.24.1, style `base-nova`)

- **Dipakai untuk:** primitive di `components/ui/` — dasar komponennya `@base-ui/react` (bukan Radix)
- **Pola standar di project ini:** tambah component dengan `npx shadcn@latest add <nama>`; `lib/utils.ts` me-re-export `cn` dari paket `cn` (milik shadcn-ui, pengganti clsx + tailwind-merge); icon `lucide-react`
- **Gotcha:** component hasil generate memakai `import { cn } from "cn"` langsung — dibiarkan apa adanya. `shadcn init` menulis ulang `app/globals.css`; jika menjalankan init/add yang menyentuh CSS lagi, cek ulang token project tidak tertimpa

### Drizzle ORM (0.45.4) + drizzle-kit (0.31.11) + postgres (3.4.11)

- **Pola standar di project ini:** `drizzle({ client: sql, schema, casing: "snake_case" })` di `db/index.ts`; `casing: "snake_case"` juga di `drizzle.config.ts` — kolom ditulis camelCase di TypeScript, jadi snake_case di database
- **Gotcha:**
  - **`postgres` di-pin ke v3 (`^3.4.11`).** Peer dependency Drizzle hanya `>=3`, sehingga npm memasang v4 — tetapi dengan v4, insert multi-baris `.returning()` mengembalikan `undefined` dan koneksi terputus di dalam transaksi seed (ditemukan di feature 02). Jangan upgrade ke v4 sampai Drizzle menyatakan dukungan resmi
  - `db/index.ts` mengimpor `server-only`, jadi skrip Node biasa (seed, tes integrasi) **tidak boleh** mengimpornya — buat client sendiri seperti `db/seed.ts`
  - Skrip `tsx` di project ini berjalan sebagai CJS: bungkus `await` dalam `async function main()` (top-level await gagal)
  - `drizzle.config.ts` memuat `.env.local` lewat `dotenv` (drizzle-kit tidak membacanya otomatis) dan langsung error bila `DATABASE_URL` kosong — juga untuk `db:generate`

### Better Auth (1.7.31)

- **Dipakai untuk:** sesi anonim pembaca + login email/password owner
- **Pola standar di project ini:** import per subpath — `better-auth/adapters/drizzle`, `better-auth/next-js` (`toNextJsHandler`, `nextCookies`), `better-auth/plugins/anonymous`, `better-auth/cookies` (`getSessionCookie` untuk `proxy.ts`), `better-auth/crypto` (`hashPassword` di seed). Sesi server: `lib/session.ts` (dibungkus `cache()` React)
- **Gotcha:**
  - Client browser: `createAuthClient()` dari `better-auth/react` di `lib/auth-client.ts` (tanpa `baseURL` = origin yang sama). `signIn.email()` mengembalikan `{ data, error }` dengan `error.status` (401 data salah, 429 rate limit) — tidak throw untuk galat HTTP
  - CLI sekarang paket `auth` (bukan `@better-auth/cli`, yang berhenti di 1.4/1.5-beta). Pin versinya sama dengan `better-auth`
  - CLI menolak config yang (langsung atau lewat import) memuat `server-only` → karena itu opsi dipisah ke `lib/auth-options.ts` dan CLI memakai `db/auth-cli.ts`
  - CLI menghasilkan `timestamp` tanpa zona — tambahkan `withTimezone: true` (lihat `database-standards.md`)
  - Request ke endpoint POST tanpa header `Origin` yang cocok ditolak (cek CSRF) — saat uji dengan curl, kirim `-H "Origin: http://localhost:3000"`
  - Dengan Cache Components, `headers()` wajib dipanggil di dalam `<Suspense>`, dan **jangan dibungkus try/catch** — saat prerender Next menolak promise-nya dengan sengaja (`HANGING_PROMISE_REJECTION`). Akibatnya `redirect()`/`notFound()` dari `requireAdmin()` terjadi setelah streaming dimulai: status HTTP tetap 200 (isi tidak dirender). Redirect 307 yang sebenarnya untuk pengunjung tanpa cookie dilakukan `proxy.ts`

### zod (4.6.7)

- **Gotcha:** zod v4 — beberapa API berbeda dari v3 (mis. `z.email()` top-level, pesan error lewat `error`), cek docs sebelum memakai

### Vitest (5.1.2) + tsx (4.23.16)

- **Pola standar di project ini:** `npm test` = `vitest run --passWithNoTests`; file test `*.test.ts` di sebelah file yang dites; alias `@` di `vitest.config.ts`
- **Gotcha:** npm 11 memblokir install script; postinstall `esbuild` (dipakai drizzle-kit, tsx, vite) belum di-approve dan semuanya tetap jalan karena binary platform dipasang lewat optional dependency. Jika suatu saat error "esbuild binary not found", jalankan `npm install-scripts approve esbuild`

### @types/node (^24)

- **Gotcha:** dinaikkan dari `^20` bawaan scaffold karena Vitest 5 butuh ≥ 22. Node lokal 26; image produksi nanti memakai Node 24 LTS

### @base-ui/react (1.10.0) — Dialog

- **Dipakai untuk:** bottom sheet ruang baca (`ReadingSettingsSheet`) dan sheet buka bab (`UnlockSheet`); kelas sheet bersama diekspor dari `ReadingSettingsSheet` (`SHEET_POPUP_CLASS` dkk.)
- **Pola standar di project ini:** `Dialog.Root open/onOpenChange` → `Dialog.Portal` → `Dialog.Backdrop` + `Dialog.Popup` (ditata sebagai sheet bawah: `fixed inset-x-0 bottom-0 max-w-120 rounded-t-2xl`), `Dialog.Title`, `Dialog.Close`. Animasi lewat `data-starting-style:` / `data-ending-style:`. Docs: `node_modules/@base-ui/react/docs/react/components/dialog.md`
- **Komponen lain yang dipakai:** `AlertDialog` (konfirmasi hapus: `Root/Portal/Backdrop/Viewport/Popup/Title/Description/Close`, role `alertdialog`), `Switch` (dibungkus `components/ui/switch.tsx`; status `data-checked`), `Dialog` sebagai panel kanan (`fixed inset-y-0 right-0 max-w-150`, geser `translate-x-full`). `Dialog.Close render={<Button …/>}` untuk tombol Batal
- **Gotcha:** popup di-portal ke `body` — atribut/variabel CSS dari pembungkus halaman (mis. `data-reader-theme`) tidak ikut; pasang ulang di `Dialog.Popup`. Komponen `Drawer` (geser untuk menutup) ada, tetapi lebih kompleks; belum dipakai
