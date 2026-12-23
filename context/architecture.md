# Architecture

Baseline arsitektur Kisahrasa. Satu aplikasi Next.js melayani dua sisi: **aplikasi pembaca** (mobile-first, bisa dipasang di HP sebagai PWA) dan **dashboard pengelolaan** (`/dashboard`, hanya owner). Jangan mengubah pola dasar ini tanpa alasan yang dicatat di `progress-tracker.md`.

---

## Stack

| Layer | Tool | Keterangan |
| --- | --- | --- |
| Framework | Next.js (App Router) | Versi terbaru stabil — cek `package.json` |
| Styling | Tailwind CSS v4 | Token via `:root` + `@theme inline` di globals.css; diproses loader `@tailwindcss/turbopack` (tanpa PostCSS) |
| UI primitives | shadcn/ui | Dipakai terutama di dashboard (Dialog, Input, Select, Table, Sheet, Switch) |
| Database | PostgreSQL 16+ | Self-hosted via Docker (lokal & produksi). Tanpa Supabase |
| ORM & migration | Drizzle ORM + drizzle-kit | Driver `postgres` (postgres.js). Schema TypeScript = sumber type |
| Auth | Better Auth | Adapter Drizzle. Plugin: `anonymous` (pembaca tanpa daftar), `admin` / kolom `role` (owner), nanti Google OAuth + `phoneNumber` (OTP WhatsApp) |
| Validasi | zod | Validasi input di boundary (Server Action / route handler) |
| Penyimpanan file | Disk lokal (`UPLOAD_DIR`) | Sampul novel. Disajikan lewat route handler. Nanti bisa pindah ke S3-compatible (MinIO/R2) |
| Pembayaran | Simulasi (prototipe) → gateway QRIS lokal (rilis tertutup) | Gateway belum dipilih — lihat Pertanyaan Terbuka di PRD |
| Pengirim OTP WhatsApp | Belum dipilih (mis. Fonnte / Qontak) | Rilis tertutup |
| Bahasa | TypeScript strict | Seluruh codebase |

Kenapa bukan Supabase: aplikasi ini kecil, satu owner, dan logika paling sensitif (koin, gate bab) memang harus di server. PostgreSQL + Drizzle memberi transaksi & constraint yang dibutuhkan tanpa layanan tambahan; otorisasi dipusatkan di lapisan data server (`lib/data/`).

---

## Struktur Folder

```
/
├── CLAUDE.md                       → Entry point Claude Code
├── .claude/commands/               → Slash commands workflow
├── context/                        → Dokumen context
│   └── designs/                    → Referensi desain (png/jpg)
├── docs/                           → PRD & catatan produk (bukan kode)
├── AGENTS.md                       → Ditulis otomatis oleh `next dev` (rujukan docs Next.js versi terpasang)
├── components.json                 → Konfigurasi shadcn/ui
├── vitest.config.ts
├── docker-compose.yml              → PostgreSQL lokal
├── drizzle.config.ts               → Konfigurasi drizzle-kit (schema → db/schema, out → db/migrations)
├── db/
│   ├── index.ts                    → Instance `db` (server-only)
│   ├── schema/                     → Definisi tabel Drizzle per domain
│   │   ├── auth.ts                 → Tabel Better Auth (user, session, account, verification)
│   │   ├── catalog.ts              → novels, chapters, genres, banners, shelves
│   │   ├── coins.ts                → coin_packages, coin_ledger, unlocks
│   │   ├── reader.ts               → progress, library_items, comments, reading_events, notifications
│   │   ├── settings.ts             → settings
│   │   └── index.ts                → Re-export seluruh schema (satu-satunya barrel di luar components/ui)
│   ├── migrations/                 → Hasil `drizzle-kit generate` + migration custom SQL. Jangan diedit setelah di-apply
│   ├── auth-cli.ts                 → Khusus CLI Better Auth (generate db/schema/auth.ts), tidak diimpor aplikasi
│   └── seed.ts                     → Data awal: 1 novel contoh, genre, paket koin, settings, owner
├── app/
│   ├── globals.css                 → Import Tailwind + @theme tokens
│   ├── layout.tsx                  → Root layout (font, metadata dari settings)
│   ├── manifest.ts                 → PWA manifest
│   ├── icon.svg · apple-icon.png · favicon.ico → Ikon aplikasi (ikon PWA 192/512/maskable di public/icons/)
│   ├── not-found.tsx · global-error.tsx → 404 umum (juga untuk dashboard) & galat root layout
│   ├── (reader)/                   → Aplikasi pembaca (bottom nav)
│   │   ├── not-found.tsx · error.tsx → 404 & galat di dalam shell pembaca
│   │   ├── layout.tsx              → Shell + gerbang usia
│   │   ├── page.tsx                → Beranda
│   │   ├── jelajah/layout.tsx · page.tsx → layout memegang kotak cari (tidak di-remount saat ?q= berubah)
│   │   ├── novel/[slug]/page.tsx · komentar/page.tsx → komentar punya header sendiri (tanpa header & nav aplikasi)
│   │   ├── baca/[novelSlug]/[no]/page.tsx
│   │   ├── rak/page.tsx
│   │   ├── dompet/page.tsx
│   │   └── masuk/page.tsx
│   ├── dashboard/                  → Dashboard owner, semua route requireAdmin()
│   │   ├── login/page.tsx          → di luar route group: tanpa sidebar
│   │   └── (panel)/                → route group: layout.tsx (requireAdmin + sidebar/drawer DashboardShell)
│   │       ├── page.tsx            → Ringkasan
│   │       ├── novel/ · novel/[id]/bab/ (+ bab/baru, bab/[babId] = editor) · banner/ · rak/ · genre/ · paket-koin/
│   │       └── pembaca/ · transaksi/ · komentar/ · pengaturan/
│   └── api/
│       ├── auth/[...all]/route.ts  → Handler Better Auth
│       ├── files/[...path]/route.ts → Sajikan file upload dari UPLOAD_DIR
│       └── payments/webhook/route.ts → (rilis tertutup) callback gateway QRIS
├── actions/                        → Server Actions per domain: coins.ts, chapters.ts, novels.ts, comments.ts, settings.ts …
├── components/
│   ├── ui/                         → shadcn/ui primitives saja
│   ├── reader/                     → Component aplikasi pembaca (NovelCard, ShelfRow, ReaderView, UnlockSheet …)
│   └── dashboard/                  → Component dashboard (DataTable, NovelForm, ChapterEditor …)
├── lib/
│   ├── auth.ts                     → Instance Better Auth (server-only)
│   ├── auth-options.ts             → Opsi Better Auth tanpa koneksi DB (field, plugin) — dipakai auth.ts & db/auth-cli.ts
│   ├── auth-client.ts              → Client Better Auth (browser)
│   ├── session.ts                  → getReader(), requireReader(), requireAdmin()
│   ├── data/                       → Query & business logic server-only per domain (chapters.ts, coins.ts, catalog.ts, stats.ts …)
│   ├── pricing.ts                  → Hitung rupiah per bab, harga bundel, biaya sisa (fungsi murni)
│   ├── storage.ts                  → Simpan/baca/hapus file upload di UPLOAD_DIR (sampul), cegah path traversal (server-only)
│   ├── dates.ts                    → Tanggal Asia/Jakarta (kunci bonus harian) & label "Hari ini/Kemarin/17 Des"
│   ├── reading-prefs.ts            → Preferensi ruang baca (tema, ukuran huruf) ↔ cookie `kr_reading`, dipakai server & client
│   └── utils.ts
├── types/                          → Type bersama lintas domain (turunan dari schema Drizzle)
├── proxy.ts                        → Next.js 16+ (dulu middleware.ts): redirect cepat /dashboard tanpa sesi. Cek nama file sesuai versi terpasang
├── .env.example
└── .env.local                      → Tidak di-commit
```

Aturan:

- Component per fitur masuk `components/reader/` atau `components/dashboard/`
- **Semua akses database lewat `lib/data/*`** (diawali `import "server-only"`). Component dan Server Action tidak menulis query Drizzle langsung kecuali sangat sederhana dan read-only di Server Component dashboard
- Business logic tidak di route handler / component — masuk `lib/data/` atau `lib/pricing.ts`
- File baru harus masuk struktur di atas; folder baru dicatat alasannya di `progress-tracker.md`

---

## Data Flow

```
Baca (Server Component):
Browser → Server Component → lib/session (getReader) → lib/data/* (Drizzle) → render HTML

Ruang baca (gate):
page baca/[novelSlug]/[no] → lib/data/chapters.getChapterForReader(readerId, chapterId)
  → harga 0 atau sudah ada di unlocks? → body lengkap
  → selain itu → { locked: true, excerpt, price } — body TIDAK ikut dikirim

Mutasi:
Browser (form/tombol) → Server Action (actions/*.ts)
  → validasi zod → ambil sesi (bukan dari input) → lib/data/* (db.transaction bila menyentuh koin)
  → revalidatePath → UI ter-update

Pembayaran (rilis tertutup):
Dompet → Server Action buat order → gateway QRIS → pembaca bayar
  → webhook /api/payments/webhook (verifikasi signature, idempotent per order id) → insert coin_ledger
```

---

## Peran & Otorisasi

| Peran | Cara dapat | Akses |
| --- | --- | --- |
| Pengunjung | Belum konfirmasi usia | Hanya gerbang usia |
| Pembaca anonim | Sesi anonim Better Auth dibuat saat konfirmasi usia | Baca bab gratis, progress, rak, bonus harian & koin (prototipe) |
| Pembaca terdaftar | Google / WhatsApp OTP (rilis tertutup); akun anonim di-link sehingga progress & koin ikut | Semua fitur pembaca, isi koin dengan uang |
| Owner | `user.role = 'admin'` (di-seed dari `ADMIN_EMAIL`) | `/dashboard` seluruhnya |

---

## Environment & Deployment

- **Lokal:** `docker compose up -d` (PostgreSQL) → `npm run db:migrate` → `npm run db:seed` → `npm run dev`
- **Produksi (rilis tertutup):** VPS sendiri (Docker / Coolify): container Next.js (`output: "standalone"`) + container PostgreSQL + volume untuk `UPLOAD_DIR`. Migration di-apply saat deploy dengan `drizzle-kit migrate` (atau skrip migrate programatik), tidak pernah `push`
- **Backup:** cron `pg_dump` harian + salinan `UPLOAD_DIR`, disimpan di luar server (wajib sebelum rilis tertutup)
- Environment: `local` dan `production`. Instance `staging` opsional saat QRIS mulai diuji
