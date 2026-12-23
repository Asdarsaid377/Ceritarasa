# Kisahrasa

Platform baca novel romansa dewasa berbahasa Indonesia. Bentuknya web mobile-first yang bisa dipasang di HP (PWA). Beberapa bab awal gratis, bab berikutnya dibuka dengan koin, per bab atau semua bab sisa sekaligus dengan diskon. Pemilik mengelola semua isi aplikasi (novel, bab, harga, banner, rak, paket koin, teks gerbang usia) dari dashboard, tanpa menyentuh kode.

> Nama "Kisahrasa" masih sementara. Nama yang tampil di aplikasi diatur dari dashboard → Pengaturan.

## Status

Prototipe selesai (fitur 01–21): aplikasi pembaca, ruang baca, dompet koin, dan dashboard lengkap.

Fitur rilis tertutup (22–26) belum dikerjakan karena butuh layanan eksternal: login Google dan WhatsApp OTP, pembayaran QRIS, serta server produksi. Di prototipe, koin bertambah lewat koreksi saldo di dashboard dan bonus harian; belum ada pembayaran sungguhan.

Rincian per fitur ada di [context/progress-tracker.md](context/progress-tracker.md).

## Stack

- Next.js 16 (App Router, Cache Components) dan React 19
- Tailwind CSS v4 dan shadcn/ui
- PostgreSQL dengan Drizzle ORM dan drizzle-kit
- Better Auth: sesi anonim untuk pembaca, email dan password untuk pemilik
- zod, TypeScript strict, Vitest

## Menjalankan secara lokal

Butuh Node.js 20.9 atau lebih baru dan Docker (untuk PostgreSQL).

1. Pasang dependensi:

   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env.local`, lalu isi:

   | Variabel | Isi |
   | --- | --- |
   | `DATABASE_URL` | `postgres://kisahrasa:kisahrasa@localhost:5432/kisahrasa` (sesuai `docker-compose.yml`) |
   | `BETTER_AUTH_SECRET` | String acak minimal 32 karakter, misalnya hasil `openssl rand -base64 32` |
   | `BETTER_AUTH_URL` | `http://localhost:3000` |
   | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Akun pemilik yang dibuat saat seed (password 8–128 karakter) |
   | `UPLOAD_DIR` | Folder penyimpanan sampul, misalnya `./storage` |

   Jangan pernah meng-commit `.env.local`. Isi `.env.example` hanya nama variabel, tanpa nilai rahasia.

3. Nyalakan database, jalankan migration, lalu isi data awal:

   ```bash
   docker compose up -d
   npm run db:migrate
   npm run db:seed
   ```

   Seed membuat akun pemilik dan satu novel contoh. Seed aman dijalankan ulang: akun yang sudah ada tidak ditimpa, dan konten contoh dilewati bila database sudah berisi novel.

4. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

   - Aplikasi pembaca: http://localhost:3000
   - Dashboard: http://localhost:3000/dashboard/login (masuk dengan `ADMIN_EMAIL` dan `ADMIN_PASSWORD`)

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server development |
| `npm run build` lalu `npm start` | Build dan jalankan versi produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate tipe route, lalu `tsc --noEmit` |
| `npm test` | Unit test (Vitest) |
| `npm run db:generate` | Buat file migration dari perubahan schema di `db/schema/` |
| `npm run db:migrate` | Terapkan migration ke database |
| `npm run db:seed` | Isi data awal |
| `npm run db:studio` | Drizzle Studio untuk melihat isi database |

Perubahan schema selalu lewat `db:generate` lalu `db:migrate`. Jangan memakai `drizzle-kit push`, dan jangan mengedit migration yang sudah diterapkan.

## Struktur folder

```
app/          Route: (reader)/ untuk aplikasi pembaca, dashboard/ untuk pemilik, api/ untuk auth & file
actions/      Server Actions per domain
components/   ui/ (shadcn), reader/, dashboard/
lib/          Sesi, auth, kueri dan logika bisnis server-only (lib/data/), fungsi tanggal & harga
db/           Schema Drizzle, migration, seed
context/      Dokumen kerja: arsitektur, aturan kode & UI, progress tracker
docs/         PRD dan catatan produk
```

Penjelasan lengkap ada di [context/architecture.md](context/architecture.md).

## Aturan inti

- **Isi bab terkunci tidak pernah dikirim ke browser** sebelum pembaca membukanya. Server hanya mengirim cuplikan, lewat satu fungsi gate di `lib/data/chapters.ts`.
- **Saldo koin = jumlah baris `coin_ledger`.** Tidak ada kolom saldo. Ledger dan `unlocks` tidak pernah diubah atau dihapus (ditolak trigger database); koreksi berupa baris baru.
- **Membuka bab = satu transaksi database:** kunci baris pembaca, cek saldo, lalu catat `unlocks` dan `coin_ledger`.
- **Tidak ada harga, teks promosi, atau nama aplikasi yang ditulis mati di kode.** Semuanya dari database dan diatur lewat dashboard.
- **Otorisasi di server:** `userId` selalu diambil dari sesi, dan setiap halaman serta action dashboard memanggil `requireAdmin()`.

## Dokumen terkait

- [docs/prd-kisahrasa.md](docs/prd-kisahrasa.md): PRD lengkap
- [context/project-overview.md](context/project-overview.md): ringkasan produk dan halaman
- [context/build-plan.md](context/build-plan.md): urutan fitur
- [CLAUDE.md](CLAUDE.md): panduan kerja untuk Claude Code
