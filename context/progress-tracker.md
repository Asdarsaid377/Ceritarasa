# Progress Tracker

Update file ini setiap selesai satu feature. Claude Code yang membaca file ini harus langsung tahu: apa yang sudah selesai, apa yang sedang dikerjakan, apa yang berikutnya.

---

## Status Saat Ini

**Phase:** 1 — Foundation
**Terakhir selesai:** 01 Setup Project (diverifikasi user 2026-12-23)
**Sedang dikerjakan:** 02 Schema Database & Seed — kode selesai, diuji di PGlite (PostgreSQL WASM); menunggu verifikasi user di PostgreSQL asli
**Berikutnya:** 03 Auth Dasar & Sesi

---

## Progress

### Phase 1 — Foundation

- [x] 01 Setup Project
- [ ] 02 Schema Database & Seed
- [ ] 03 Auth Dasar & Sesi

### Phase 2 — Aplikasi Pembaca

- [ ] 04 Shell Pembaca & Gerbang Usia
- [ ] 05 Beranda
- [ ] 06 Jelajah
- [ ] 07 Detail Novel
- [ ] 08 Ruang Baca & Gate Bab
- [ ] 09 Dompet
- [ ] 10 Buka Bab
- [ ] 11 Rak Saya
- [ ] 12 Komentar

### Phase 3 — Dashboard Pengelolaan

- [ ] 13 Layout Dashboard & Ringkasan
- [ ] 14 Novel
- [ ] 15 Bab
- [ ] 16 Banner & Rak Beranda
- [ ] 17 Genre & Paket Koin
- [ ] 18 Pembaca & Transaksi
- [ ] 19 Komentar (Moderasi)
- [ ] 20 Pengaturan

### Phase 4 — Penyelesaian Prototipe

- [ ] 21 PWA & Polishing → **Milestone Prototipe**

### Phase 5 — Rilis Tertutup

- [ ] 22 Login Google & Link Akun Anonim
- [ ] 23 Login WhatsApp OTP (butuh: provider WhatsApp dipilih)
- [ ] 24 Pembayaran QRIS (butuh: gateway dipilih)
- [ ] 25 Notifikasi Bab Baru
- [ ] 26 Deployment Produksi & Backup → **Milestone Rilis Tertutup**

---

## Keputusan Selama Build (Decisions)

_Format: tanggal — keputusan — alasan._

- 2026-12-23 — Stack diganti dari Next.js + Supabase (PRD & context-kit) menjadi Next.js + PostgreSQL self-hosted + Drizzle ORM + Better Auth — permintaan user (tidak memakai Supabase); aplikasi kecil dengan satu owner, logika sensitif (koin, gate bab) memang harus di server. `supabase-standards.md` diganti `database-standards.md`.
- 2026-12-23 — Tabel `readers` PRD diwujudkan sebagai tabel `user` Better Auth + kolom tambahan — menghindari dua sumber identitas.
- 2026-12-23 — Tabel tambahan di luar PRD: `library_items` (Rak saya), `reading_events` (funnel per bab untuk tujuan bisnis ke-3), `notifications` & `payment_orders` (rilis tertutup); kolom tambahan `novels.slug`, `novels.word_count`, `novels.age_rating` — dibutuhkan fitur yang ada di PRD tetapi belum punya tempat di model data.
- 2026-12-23 — Pembaca mendapat sesi anonim saat konfirmasi usia — PRD meminta bab gratis dibaca tanpa daftar, tetapi progress, koin bonus, dan funnel butuh identitas pembaca sejak awal.
- 2026-12-23 — Naskah bab disimpan sebagai teks polos (paragraf dipisah baris kosong), bukan HTML — mencegah XSS dan menyederhanakan cuplikan.
- 2026-12-23 — (01) Token UI memakai penamaan shadcn (`primary`, `card`, `muted-foreground`, …) sebagai satu-satunya sistem token, menggantikan nama template kit (`accent`, `surface`, `text-primary`) — shadcn memakai `accent` untuk hover sehingga dua sistem akan bentrok. Nilai masih template.
- 2026-12-23 — (01) Halaman kosong feature 01 dibuat tanpa referensi desain — hanya verifikasi token latar, bukan halaman produk.
- 2026-12-23 — (01) Konfigurasi scaffold Next 16.5 dipertahankan: `cacheComponents` + `partialPrefetching` aktif, Tailwind lewat loader Turbopack.
- 2026-12-23 — (01) Script `db:seed` ditunda ke feature 02 bersama `db/seed.ts` — menghindari script yang menunjuk file yang belum ada.
- 2026-12-23 — (02) FK `reader_id`/`author_id` ke tabel `user` ditunda ke migration feature 03 — tabel Better Auth belum ada; daftar FK yang wajib ditambahkan ada di `database-standards.md` → Status implementasi.
- 2026-12-23 — (02) Trigger append-only juga menolak TRUNCATE pada `coin_ledger`/`unlocks` — riwayat uang tidak bisa dikosongkan lewat jalan pintas; reset lokal dengan menghapus volume Docker.
- 2026-12-23 — (02) Driver `postgres` di-pin ke v3 — v4 tidak kompatibel dengan Drizzle 0.45 (insert `.returning()` multi-baris mengembalikan undefined).
- 2026-12-23 — (02) Nilai default settings hanya ada di `db/seed.ts`; `lib/settings.ts` hanya berisi bentuk (zod) — mematuhi aturan "tidak ada teks/harga hardcode di kode aplikasi".
- 2026-12-23 — Sampul disimpan di disk (`UPLOAD_DIR`) dan disajikan lewat route handler — cukup untuk skala rilis tertutup, bisa dipindah ke S3-compatible nanti.

---

## Catatan (Notes)

- PRD asli: `docs/prd-kisahrasa.md`; teks prototipe: `docs/prototipe-kisahrasa.md`.
- `context/designs/` masih kosong → setiap feature UI akan berhenti meminta referensi desain (aturan CLAUDE.md). `ui-tokens.md` dan `ui-rules.md` masih nilai template.
- Pertanyaan terbuka dari PRD yang memblokir feature: gateway QRIS yang menerima konten dewasa (24), provider OTP WhatsApp (23), nama & domain final (26), opini hukum Pasal 407 KUHP (sebelum rilis publik).
- Setup lokal: salin `.env.example` → `.env.local`, isi `DATABASE_URL=postgres://kisahrasa:kisahrasa@localhost:5432/kisahrasa` (default docker-compose), lalu `docker compose up -d`.
- npm 11 memblokir install script esbuild — sengaja tidak di-approve, tool tetap jalan (lihat `library-docs.md`).
