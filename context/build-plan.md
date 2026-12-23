# Build Plan

## Prinsip Inti

**UI halaman penuh dengan mock data dulu — diverifikasi visual sebelum logic ditulis.** Setelah UI benar, fungsionalitas dibangun dan di-wiring ke UI selangkah demi selangkah. Setiap feature harus terlihat dan bisa dites sebelum lanjut ke berikutnya. Tidak ada fase backend yang "tidak kelihatan".

Urutan pengerjaan setiap halaman:

1. Referensi desain dikonfirmasi (lihat `ui-workflow.md`)
2. UI lengkap dengan mock data → verifikasi visual oleh user
3. Schema database (migration) jika halaman butuh data baru
4. Wiring data asli + Server Actions
5. Edge cases: loading, error, empty state
6. Update `progress-tracker.md` + `ui-registry.md`

Pengecualian untuk Kisahrasa: schema inti dibuat lebih awal (feature 02) karena hampir semua halaman membaca tabel yang sama, dan data contoh dibutuhkan untuk memverifikasi UI dengan konten nyata.

Milestone sesuai PRD:

- **Prototipe** = Phase 1–4 selesai (semua alur bisa dicoba, pembayaran simulasi, satu novel contoh)
- **Rilis tertutup** = Phase 5 selesai

---

## Phase 1 — Foundation

### 01 Setup Project
- Init Next.js (App Router, TypeScript strict) + Tailwind v4. Karena folder sudah berisi `CLAUDE.md`, `context/`, `docs/`, scaffold di folder sementara lalu pindahkan isinya — jangan menimpa file context
- Struktur folder sesuai `architecture.md`, `.env.example`, script npm: `dev`, `build`, `lint`, `test`, `db:generate`, `db:migrate`, `db:seed`, `db:studio`
- `docker-compose.yml` PostgreSQL (tag versi di-pin) + `drizzle.config.ts` + `db/index.ts`
- shadcn/ui init; Vitest terpasang
- globals.css dengan token dari `ui-tokens.md` (masih nilai template bila desain belum ada)
- **Verifikasi:** `docker compose up -d` jalan, `npm run dev` menampilkan halaman kosong dengan background token, `npm run build` dan `npm run lint` lolos

### 02 Schema Database & Seed
- Schema Drizzle untuk semua tabel di `database-standards.md` (kecuali auth, `notifications`, `payment_orders`): genres, novels, chapters, banners, shelves, coin_packages, coin_ledger, unlocks, comments, progress, library_items, reading_events, settings
- Constraint: unik `(novel_id, no)`, `(reader_id, chapter_id)`, `(reader_id, type, ref)`; index FK
- Migration custom: trigger tolak UPDATE/DELETE pada `coin_ledger` dan `unlocks`
- `db/seed.ts`: 1 novel contoh "Kontrak di Ujung Losari" (≥ 6 bab, 2 gratis), 1 novel "Segera terbit", genre, 4 paket koin PRD, settings default (nama aplikasi, slogan, teks gerbang usia, disclaimer, bonus harian 10, diskon bundel 20), 1 banner, 2 rak ("Mulai dari sini", "Segera terbit")
- **Verifikasi:** `db:migrate` + `db:seed` sukses; data terlihat di Drizzle Studio; mencoba `UPDATE coin_ledger` di psql ditolak trigger

### 03 Auth Dasar & Sesi
- Better Auth + adapter Drizzle; schema tabel auth di-generate, kolom tambahan `role`, `age_confirmed_at`
- Plugin anonymous untuk pembaca; email/password hanya untuk owner (sign-up publik dimatikan); seed owner dari `ADMIN_EMAIL`
- `lib/session.ts`: `getReader()`, `requireReader()`, `requireAdmin()`; `proxy.ts` untuk redirect `/dashboard/*`
- UI: `/dashboard/login` (form sederhana)
- **Verifikasi:** login owner berhasil masuk `/dashboard` (halaman placeholder); tanpa sesi → diarahkan ke login; sesi anonim tidak bisa membuka `/dashboard`

---

## Phase 2 — Aplikasi Pembaca

### 04 Shell Pembaca & Gerbang Usia
**UI:** layout `(reader)` mobile-first (kolom ≈ 480px di desktop), header dengan nama aplikasi + saldo, bottom nav (Beranda, Jelajah, Rak, Dompet), overlay gerbang usia
**Logic:** nama aplikasi, slogan, teks gerbang dari `settings`; konfirmasi → buat sesi anonim + isi `age_confirmed_at`; menolak → layar keluar tanpa konten; komponen `AgeBadge` 18+
- **Verifikasi:** browser baru selalu melihat gerbang dulu; setelah konfirmasi, refresh tidak memunculkan gerbang lagi; ubah teks gerbang di DB → berubah di UI

### 05 Beranda
**UI:** carousel banner, rak horizontal berisi kartu novel (sampul, judul, label 18+, status)
**Logic:** banner & rak `visible` berurutan `sort`, isi rak urut `novel_ids`; novel tersembunyi tidak tampil
- **Verifikasi:** ubah urutan/isi rak & banner di DB → beranda mengikuti; empty state bila tidak ada rak

### 06 Jelajah
**UI:** kotak cari, chip genre, grid/list hasil
**Logic:** cari judul atau tag (case-insensitive), filter genre via search params, genre urut `sort`
- **Verifikasi:** cari tag "CEO" menemukan novel yang benar; filter genre bekerja; empty state hasil kosong

### 07 Detail Novel
**UI:** sampul, label 18+, judul, status, jumlah kata, sinopsis, tag, tombol Baca/Lanjut baca + Simpan, daftar bab (ikon gembok / terbuka / gratis), ringkasan biaya sisa (koin + rentang rupiah, harga bundel)
**Logic:** `lib/pricing.ts` (rupiah per koin dari paket aktif, biaya sisa, harga bundel) + unit test; hanya bab `published`
- **Verifikasi:** angka biaya sisa cocok dengan contoh PRD (20 bab × 25 = 500 koin, bundel 400); test pricing lolos

### 08 Ruang Baca & Gate Bab
**UI:** teks bab, pengaturan bacaan (ukuran huruf, tema terang/krem/gelap), navigasi bab, disclaimer di akhir bab, layar bab terkunci (cuplikan + harga koin/rupiah + tombol buka — tombol belum berfungsi)
**Logic:** `getChapterForReader` (body tidak di-select bila terkunci), simpan `progress` + posisi scroll, preferensi bacaan di localStorage, catat `reading_events` (`chapter_view`, `chapter_finish`, `unlock_prompt`)
- **Verifikasi:** bab gratis terbaca penuh; di bab terkunci, View Source / tab Network tidak memuat isi bab selain cuplikan; posisi terakhir kembali setelah refresh

### 09 Dompet
**UI:** saldo, daftar paket (koin + bonus + harga + label), tombol bonus harian, riwayat transaksi
**Logic:** saldo = sum ledger; pembelian simulasi (ledger `topup` + `package_bonus`, ditandai simulasi); bonus harian sekali per hari Asia/Jakarta (constraint unik); test bonus ganda
- **Verifikasi:** klaim bonus dua kali di hari yang sama hanya menambah sekali; riwayat menampilkan semua baris

### 10 Buka Bab
**UI:** bottom sheet buka bab: per bab / semua sisa (diskon), saldo, CTA ke dompet bila kurang
**Logic:** Server Action buka bab & bundel sesuai "Koin — Aturan Transaksi" (`database-standards.md`); setelah sukses langsung tampil isi bab; catat `reading_events` `unlock`; test: saldo kurang, ketukan ganda, dua permintaan paralel, bundel dengan pembulatan
- **Verifikasi:** alur prototipe PRD jalan: baca 2 bab gratis → bab 3 terkunci → ambil bonus → buka dengan koin; klik ganda tidak memotong dua kali

### 11 Rak Saya
**UI:** daftar novel tersimpan dengan bab terakhir dibaca + tombol Lanjut baca; tombol simpan/hapus di detail novel
**Logic:** `library_items`, gabung dengan `progress`
- **Verifikasi:** simpan novel → muncul di Rak; Lanjut baca membuka bab & posisi terakhir; empty state

### 12 Komentar
**UI:** daftar komentar di detail novel + form kirim
**Logic:** komentar baru `pending`, hanya `approved` yang tampil; pembaca melihat status komentarnya sendiri; validasi panjang
- **Verifikasi:** komentar baru tidak tampil ke pembaca lain sampai disetujui (set manual di DB dulu — UI moderasi di feature 19)

---

## Phase 3 — Dashboard Pengelolaan

### 13 Layout Dashboard & Ringkasan
**UI:** sidebar + header; kartu ringkasan (bab dibuka, koin terpakai, pengisian, komentar menunggu) dengan filter rentang tanggal; tabel funnel per bab per novel (pembaca melihat, layar buka tampil, dibuka, lanjut ke bab berikutnya)
**Logic:** `lib/data/stats.ts` dari `reading_events`, `unlocks`, `coin_ledger`
- **Verifikasi:** angka cocok dengan aktivitas yang dilakukan di feature 08–10

### 14 Novel
**UI:** tabel novel + form (judul, slug, sinopsis, genre, tag, label usia, status, sampul, tampil/sembunyi)
**Logic:** CRUD, upload sampul ke `UPLOAD_DIR` + route `api/files`, hapus dengan konfirmasi yang menyebut jumlah bab yang ikut terhapus (tolak hapus bila sudah ada `unlocks` — sarankan sembunyikan)
- **Verifikasi:** ubah judul → beranda & detail berubah; sembunyikan → hilang dari pembaca; dialog hapus menyebut jumlah bab

### 15 Bab
**UI:** daftar bab per novel + editor (nomor, judul, naskah textarea, harga koin, draf/terbit), pratinjau tampilan ruang baca
**Logic:** CRUD, terbitkan mengisi `published_at`, `word_count` novel dihitung ulang, ubah harga tidak menyentuh `unlocks`
- **Verifikasi:** draf tidak terlihat pembaca; terbitkan → muncul di daftar bab; pembaca yang sudah membuka tetap punya akses setelah harga diubah

### 16 Banner & Rak Beranda
**UI:** daftar + form; atur urutan (naik/turun), pilih isi rak dan urutannya, tampil/sembunyi
- **Verifikasi:** perubahan langsung tercermin di beranda

### 17 Genre & Paket Koin
**UI:** CRUD genre (nama, urutan) dan paket koin (koin, bonus, harga rupiah, label, urutan, aktif)
- **Verifikasi:** saringan Jelajah & Dompet mengikuti; rentang rupiah per bab di detail novel ikut berubah

### 18 Pembaca & Transaksi
**UI:** tabel pembaca (nama/kontak, saldo, jumlah bab dibuka, status usia) + form koreksi saldo dengan alasan; tabel transaksi dengan filter tipe (read-only, tanpa tombol hapus)
**Logic:** koreksi saldo = insert ledger `adjustment`
- **Verifikasi:** koreksi saldo menambah baris baru, saldo pembaca berubah, tidak ada cara menghapus transaksi

### 19 Komentar (Moderasi)
**UI:** antrean komentar menunggu + semua komentar; aksi setujui / sembunyikan / hapus (dengan konfirmasi)
- **Verifikasi:** setujui → tampil di detail novel; sembunyikan → hilang

### 20 Pengaturan
**UI:** form nama aplikasi, slogan, teks gerbang usia, disclaimer, bonus harian, diskon bundel (%), aktif/nonaktif gerbang usia
**Logic:** simpan ke `settings` dengan validasi zod; `revalidatePath` seluruh aplikasi pembaca
- **Verifikasi:** setiap nilai yang diubah terlihat di aplikasi pembaca tanpa deploy

---

## Phase 4 — Penyelesaian Prototipe

### 21 PWA & Polishing
- `app/manifest.ts`, ikon, theme color; metadata judul dari settings
- Audit loading / error / empty state semua halaman; audit tidak ada teks promosi/harga hardcode
- Uji ujung-ke-ujung di HP nyata
- **Verifikasi:** aplikasi bisa "Add to Home Screen"; tiga langkah di `docs/prototipe-kisahrasa.md` berjalan
- **→ Milestone: Prototipe selesai**

---

## Phase 5 — Rilis Tertutup

### 22 Login Google & Link Akun Anonim
**UI:** `/masuk`, prompt daftar di layar buka bab sebelum isi koin berbayar
**Logic:** Google OAuth; saat link, pindahkan unlocks, ledger, progress, rak, komentar dari akun anonim; test pemindahan data
- **Verifikasi:** pembaca anonim dengan koin & bab terbuka → login Google → semuanya masih ada

### 23 Login WhatsApp OTP
- **Prasyarat:** provider WhatsApp dipilih user
- Plugin phone number + pengirim OTP, rate limit kirim OTP
- **Verifikasi:** OTP diterima di WhatsApp, login berhasil, akun anonim ter-link

### 24 Pembayaran QRIS
- **Prasyarat:** gateway yang menerima kategori konten dewasa dipilih (Pertanyaan Terbuka PRD)
- Tabel `payment_orders`, buat order → tampilkan QRIS → webhook (verifikasi signature, idempoten) → ledger `topup`; status order di dompet; pembelian simulasi dimatikan di produksi
- **Verifikasi:** bayar di sandbox gateway → saldo bertambah sekali walau webhook dikirim ulang

### 25 Notifikasi Bab Baru
- Tabel `notifications`; saat bab terbit, buat notifikasi untuk pembaca yang menyimpan novel; ikon lonceng + daftar notifikasi
- **Verifikasi:** terbitkan bab → pembaca yang menyimpan novel melihat notifikasi

### 26 Deployment Produksi & Backup
- Dockerfile (`output: "standalone"`), deploy ke VPS/Coolify, volume `UPLOAD_DIR`, migrate saat deploy, HTTPS, domain
- Cron `pg_dump` + salinan upload ke penyimpanan luar; uji restore
- **Verifikasi:** aplikasi produksi jalan; backup terbaru bisa di-restore ke database lokal
- **→ Milestone: Rilis tertutup siap (setelah konten 3 novel × ≥ 20 bab dimasukkan owner)**
