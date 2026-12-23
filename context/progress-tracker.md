# Progress Tracker

Update file ini setiap selesai satu feature. Claude Code yang membaca file ini harus langsung tahu: apa yang sudah selesai, apa yang sedang dikerjakan, apa yang berikutnya.

---

## Status Saat Ini

**Phase:** 4 — Penyelesaian Prototipe
**Terakhir selesai:** 21 PWA & Polishing → **Milestone Prototipe** (diverifikasi E2E 2026-12-23, belum dicek user; pemasangan di HP nyata perlu dicek user)
**Sedang dikerjakan:** — (22–26 menunggu input eksternal: kredensial Google OAuth, penyedia WhatsApp OTP, gateway QRIS, server produksi)
**Berikutnya:** 22 Login Google & WhatsApp OTP (butuh kredensial eksternal)

---

## Progress

### Phase 1 — Foundation

- [x] 01 Setup Project
- [x] 02 Schema Database & Seed
- [x] 03 Auth Dasar & Sesi

### Phase 2 — Aplikasi Pembaca

- [x] 04 Shell Pembaca & Gerbang Usia
- [x] 05 Beranda
- [x] 06 Jelajah
- [x] 07 Detail Novel
- [x] 08 Ruang Baca & Gate Bab
- [x] 09 Dompet
- [x] 10 Buka Bab
- [x] 11 Rak Saya
- [x] 12 Komentar

### Phase 3 — Dashboard Pengelolaan

- [x] 13 Layout Dashboard & Ringkasan
- [x] 14 Novel
- [x] 15 Bab
- [x] 16 Banner & Rak Beranda
- [x] 17 Genre & Paket Koin
- [x] 18 Pembaca & Transaksi
- [x] 19 Komentar (Moderasi)
- [x] 20 Pengaturan

### Phase 4 — Penyelesaian Prototipe

- [x] 21 PWA & Polishing → **Milestone Prototipe**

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
- 2026-12-23 — (03) User meminta desain seluruh aplikasi dibuat dulu di Claude Design; prompt per batch ada di `docs/prompt-claude-design.md`, hasil export (nama file sesuai prompt) masuk `context/designs/`. UI feature 03+ menunggu desain itu.
- 2026-12-23 — (03) Role owner lewat `user.additionalFields.role` (`reader`/`admin`) + check constraint, bukan plugin `admin` Better Auth — plugin admin membawa ban/impersonate yang tidak dibutuhkan satu owner.
- 2026-12-23 — (03) Opsi Better Auth dipisah ke `lib/auth-options.ts` + file CLI `db/auth-cli.ts` (file baru di luar daftar awal architecture, sudah dicatat di sana) — CLI tidak bisa memuat `server-only`, dan pengaman `server-only` di `db/index.ts` tidak boleh dilepas.
- 2026-12-23 — (03) Timestamp tabel auth diubah ke `timestamptz` (CLI menghasilkan tanpa zona) — konsisten dengan standar dan mencegah pergeseran 7 jam waktu kedaluwarsa sesi di server WIB.
- 2026-12-23 — (03) Satu migration `0002_auth_users` untuk tabel auth + semua FK `reader_id`/`author_id` (satu perubahan logis: memperkenalkan user), plus `0003_user_role_check` (custom).
- 2026-12-23 — (03) `requireAdmin()`: tanpa sesi → `/dashboard/login`; sesi non-admin → `notFound()`. Karena Cache Components, keduanya terjadi di dalam `<Suspense>` (HTTP 200 dengan UI not-found / redirect di client); 307 sesungguhnya untuk pengunjung tanpa cookie dari `proxy.ts`.
- 2026-12-23 — (03) Referensi desain = canvas Claude Design (link & peta route → artboard di `context/designs/README.md`), dibaca langsung dari kode artboard; PNG tidak wajib lagi. `ui-workflow.md` step 1 disesuaikan.
- 2026-12-23 — (03) Token final dari canvas masuk `globals.css` + `ui-tokens.md`; token baru `secondary-hover`, `destructive-hover`, `destructive-foreground` (desain memakai hex itu langsung). `--radius-2xl` diubah ke 2× radius (20px, sudut sheet). Font: Plus Jakarta Sans (`--font-sans`) + Literata (`--font-serif`). `ui-rules.md` diisi dari desain.
- 2026-12-23 — (03) Primitive shadcn Button/Input/Label dimodifikasi mengikuti sistem desain (detail di `ui-registry.md`).
- 2026-12-23 — (03) Login owner lewat `authClient.signIn.email` di browser, bukan Server Action `auth.api.signInEmail` — panggilan `auth.api` dari server melewati rate limit Better Auth (sign-in dibatasi 3 per 10 detik di produksi).
- 2026-12-23 — (03) `lib/data/settings.ts` (`getAppSettings`) dibuat lebih awal dari rencana (feature 04) — wordmark login wajib dari settings, bukan teks mati. Dibaca per request via `connection()` agar `next build` tidak butuh database.
- 2026-12-23 — (03) Halaman `/dashboard` sementara hanya teks "Dashboard — masuk sebagai <email>" tanpa referensi desain — placeholder verifikasi akses, diganti di feature 13.
- 2026-12-23 — (03) Seed mengisi `novels.author_id` dengan id owner.
- 2026-12-23 — (04) Gerbang usia diputuskan di server (`ReaderShell`): selama usia belum dikonfirmasi, `children` route pembaca tidak dirender sama sekali. Konfirmasi = `authClient.signIn.anonymous()` dari browser (hanya bila belum ada sesi; owner yang sudah login tidak dibuatkan sesi anonim) lalu Server Action `confirmAgeAction()` mengisi `age_confirmed_at` sekali.
- 2026-12-23 — (04) Settings gagal dimuat → reader menampilkan layar gangguan, bukan konten tanpa gerbang (gagal tertutup). `age_gate_enabled = false` → shell tanpa sesi, saldo "0 koin".
- 2026-12-23 — (04) `getBalance` (`lib/data/coins.ts`) dibuat sekarang untuk pil saldo header; fungsi koin lain tetap di feature 09–10. `formatCoins()` di `lib/utils.ts`.
- 2026-12-23 — (04) Link nav Jelajah/Rak/Dompet masih 404 sampai feature 06/09/11 — tidak dibuat halaman placeholder (di luar scope).
- 2026-12-23 — (04) Dev server mencatat insight Next 16.5 "Could not validate that a segment … has instant navigation" untuk route pembaca: saat validasi tanpa sesi, gerbang menggantikan halaman. Disengaja (keamanan konten); bisa dibungkam dengan `export const instant = false` di `app/(reader)/layout.tsx` bila mengganggu — belum dipakai.
- 2026-12-23 — (05) `getHomeContent()` (`lib/data/catalog.ts`): banner hanya tampil bila novelnya `visible`; isi rak mengikuti `novel_ids`, id novel tersembunyi/terhapus dilewati, rak tanpa novel tampil tidak dirender. Tanpa rak tampil → empty state "Raknya masih kosong" (banner tidak ditampilkan sendirian). Kartu hanya menerima `NovelCardData` (tanpa sinopsis).
- 2026-12-23 — (05) Warna banner bergantian per urutan (primary, secondary) sesuai desain, bukan kolom DB. Pita bawah desain (`#4A162B`/`#CDB9BC`) didekati dengan token `primary-hover`/`secondary-hover`. Token baru `--shadow-cover`, utility `scrollbar-none`.
- 2026-12-23 — (05) Sampul tanpa `cover_path` → bidang `primary-soft` dengan judul serif; sampul asli via `next/image` (`unoptimized`) ke `/api/files/<path>` yang baru ada di feature 14.
- 2026-12-23 — (05) Env opsional `DATABASE_POOL_MAX` (default 10) di `db/index.ts` — PGlite hanya satu sesi sehingga query paralel dari beberapa koneksi bertabrakan; `.env.local` lokal diisi `1`.
- 2026-12-23 — (06) Pencarian Jelajah = `ILIKE` "memuat" pada judul ATAU salah satu tag (`unnest(tags)`), wildcard `% _ \` di-escape; hanya novel `visible`, urut judul, maks 100 hasil. Search params divalidasi zod (`q` ≤100 karakter, `genre` uuid yang dikenal) — nilai salah diabaikan, bukan error.
- 2026-12-23 — (06) Kotak cari tinggal di `app/(reader)/jelajah/layout.tsx` (file baru, di luar daftar architecture) — segmen page di-remount setiap search params berubah sehingga input di page kehilangan fokus saat mengetik. Pencarian langsung (jeda 300ms, `router.replace`); tanpa JS tetap form GET.
- 2026-12-23 — (06) "Hapus pencarian" hanya menghapus kata kunci (genre dipertahankan), beda dari prototipe yang ikut mereset genre — sesuai label tombol. Contoh tag di teks empty state ("kontrak atau kapal") diganti teks umum agar tidak basi saat katalog berubah.
- 2026-12-23 — (06) Link bergaya tombol memakai `cn(buttonVariants(...), "hover:bg-accent")` — tanpa `cn()` kelas border bertabrakan, dan `enabled:hover` tidak berlaku untuk `<a>`.
- 2026-12-23 — (07) Rupiah per koin = `price_idr / (coins + bonus)` dari paket aktif (koin bonus ikut diterima pembaca); tampilan "≈" dibulatkan ke 3 angka penting — cocok dengan semua angka desain (2.983 → 2.980, 11.933 → 11.900). Tanpa paket aktif → rupiah tidak ditampilkan.
- 2026-12-23 — (07) Bundel di detail hanya tampil bila ≥2 bab terkunci dan `bundle_discount_percent` > 0. Tombol "Buka N bab sekaligus" ditunda ke feature 10 (butuh transaksi buka bab).
- 2026-12-23 — (07) Tombol Simpan sudah fungsional (`actions/library.ts` + `lib/data/library.ts`, idempoten) karena tercantum di UI feature 07; halaman Rak Saya tetap feature 11.
- 2026-12-23 — (07) `ReaderHeader` jadi client component: varian detail (`/novel/*`) menampilkan tombol Kembali (Navigation API → `router.back()` bila entri sebelumnya di aplikasi, selain itu ke Beranda).
- 2026-12-23 — (07) Halaman not found masih bawaan Next (bahasa Inggris) — belum ada artboard; perlu dibuat bersama polishing (feature 21).
- 2026-12-23 — (08) Preferensi bacaan (tema, ukuran huruf) disimpan di cookie `kr_reading` (`lib/reading-prefs.ts`, file baru), bukan localStorage seperti build-plan — server langsung merender tema terpilih sehingga tidak ada kilatan terang bagi pembaca tema Gelap. Isinya hanya preferensi tampilan.
- 2026-12-23 — (08) Cuplikan bab terkunci dipotong di PostgreSQL (`regexp_split_to_array` + slice); progress hanya untuk bab terbaca; jenis event divalidasi server terhadap status bab. Tombol "Buka bab ini" nonaktif sampai feature 10.
- 2026-12-23 — (08) Next 16 menyimpan halaman yang pernah dikunjungi di DOM (React `<Activity>`, tersembunyi): query DOM lewat ref, `useId` untuk id, latar ruang baca = lapisan `fixed` milik halaman (bukan `:has()` di layout). Dicatat di `library-docs.md`.
- 2026-12-23 — (08) `getRupiahRate()` dipindah ke `lib/data/coins.ts` (dipakai detail & ruang baca).
- 2026-12-23 — Sampul disimpan di disk (`UPLOAD_DIR`) dan disajikan lewat route handler — cukup untuk skala rilis tertutup, bisa dipindah ke S3-compatible nanti.

---

## Catatan (Notes)

- PRD asli: `docs/prd-kisahrasa.md`; teks prototipe: `docs/prototipe-kisahrasa.md`.
- Referensi desain: canvas Claude Design (lihat `context/designs/README.md`); token & aturan UI sudah final di `ui-tokens.md` / `ui-rules.md`.
- Pertanyaan terbuka dari PRD yang memblokir feature: gateway QRIS yang menerima konten dewasa (24), provider OTP WhatsApp (23), nama & domain final (26), opini hukum Pasal 407 KUHP (sebelum rilis publik).
- Setup lokal: salin `.env.example` → `.env.local`, isi `DATABASE_URL=postgres://kisahrasa:kisahrasa@localhost:5432/kisahrasa` (default docker-compose), lalu `docker compose up -d`.
- Docker belum terpasang di mesin dev. Pengujian sementara: server PGlite (`@electric-sql/pglite-socket`, dipasang di scratchpad, bukan di project) di port 5432 dengan `-m 20`; wajib `DATABASE_POOL_MAX=1` di `.env.local`.
- `.env.example` di working tree berisi baris token GitHub (`ghp_…`) yang tidak sengaja tertempel — jangan di-commit; token harus di-revoke.
- npm 11 memblokir install script esbuild — sengaja tidak di-approve, tool tetap jalan (lihat `library-docs.md`).
- 2026-12-23 — (09) Pembelian paket di prototipe = simulasi: baris `topup` dengan `ref = sim:<uuid>` dan catatan "Pembelian simulasi (prototipe)", ditambah baris `package_bonus` bila paket berbonus; pita "Mode prototipe" di header Dompet. Diganti alur QRIS di feature 24.
- 2026-12-23 — (09) Bonus harian idempoten lewat indeks unik ledger `(reader_id, type, ref)` dengan `ref` = tanggal Asia/Jakarta (`lib/dates.ts`, file baru, dicatat di architecture); klaim ganda/paralel → "Bonus hari ini sudah diambil.". `daily_bonus_coins = 0` menyembunyikan tombol bonus.
- 2026-12-23 — (09) "1 bab = N koin" di kartu saldo memakai harga bab berbayar terbit yang paling sering dipakai — harga bab bisa berbeda per bab, tidak ada satu harga global.
- 2026-12-23 — (10) Konfirmasi buka bab membawa `expectedCoins` (harga yang dilihat pembaca); server menolak dengan "Harga sudah berubah" bila harga/isi bundel berbeda — pembaca tidak pernah terpotong lebih dari angka yang ia setujui.
- 2026-12-23 — (10) "Semua bab sisa" = semua bab berbayar terbit yang belum dibuka (termasuk sebelum bab yang sedang dibaca), sama dengan ringkasan di Detail. Satu aturan `bundleOffer` dipakai UI dan transaksi.
- 2026-12-23 — (10) Tombol "Buka N bab sekaligus" di Detail membuka sheet yang sama dengan satu pilihan bundel (tanpa artboard khusus, diturunkan dari `BukaBab`); setelah berhasil pembaca tetap di Detail dengan kabar sukses.
- 2026-12-23 — (10) Uji dua permintaan paralel berjalan di PGlite (satu koneksi) — wajib diulang di PostgreSQL sungguhan (Docker) sebelum rilis tertutup.
- 2026-12-23 — (11) Urutan Rak: yang terakhir dibaca/disimpan lebih dulu (`coalesce(progress.updated_at, library_items.created_at)`); tombol terisi hanya untuk novel teratas yang sedang dibaca, sisanya garis (sesuai artboard). "N dari M bab" = urutan bab terakhir di antara bab terbit.
- 2026-12-23 — (12) Desain meminta "Nama yang ditampilkan" per komentar → kolom baru `comments.author_name` (migration 0004), bukan `user.name` — sesi anonim tidak punya nama, dan nama yang disetujui owner tidak boleh berubah diam-diam. Form mengisi ulang nama terakhir pembaca.
- 2026-12-23 — (12) Komentar di halaman tersendiri `/novel/[slug]/komentar` (artboard `Komentar`) tanpa header & nav aplikasi; detail novel menampilkan jumlah + 2 komentar disetujui terbaru + "Tulis komentar". Teks kosong "Belum ada komentar. Jadilah yang pertama." tanpa artboard khusus.
- 2026-12-23 — (13) Halaman dashboard di route group `app/dashboard/(panel)/` (layout: `requireAdmin()` + sidebar) agar `/dashboard/login` tetap tanpa sidebar; tiap halaman tetap memanggil `requireAdmin()`.
- 2026-12-23 — (13) Funnel: "Pembaca melihat" = pembaca berbeda dengan `chapter_view` ATAU `unlock_prompt` (pembaca bab terkunci juga membuka halamannya — sesuai angka desain, layar buka ≤ melihat); "Lanjut" = melihat bab ini dan bab terbit berikutnya; semua dalam rentang tanggal WIB. "Dibuka" bisa > 100% dari layar buka karena bundel membuka bab tanpa layar buka (catatan kaki desain). Pengisian = rupiah baris topup (prototipe: simulasi).
- 2026-12-23 — (14) Form novel = panel kanan (Dialog base-ui) di atas tabel, state client — bukan route terpisah. Novel baru: slug mengikuti judul sampai diubah manual; novel lama: slug tidak berubah sendiri saat judul diganti (tautan lama tetap jalan). Slug bentrok → pesan, bukan error.
- 2026-12-23 — (14) Sampul: tipe dicek dari isi file (magic bytes JPG/PNG/WebP), ≤ 2 MB, disimpan apa adanya (tanpa konversi/resize) di `UPLOAD_DIR/covers/<uuid>.<ext>`; sampul lama & sampul novel yang dihapus ikut dihapus dari disk. `experimental.serverActions.bodySizeLimit = "3mb"`. Logika file di `lib/storage.ts` (file baru, dicatat di architecture).
- 2026-12-23 — (14) Hapus novel ditolak bila ada `unlocks` di salah satu babnya (dicek di transaksi + FK RESTRICT sebagai cadangan) → dialog "Novel ini tidak bisa dihapus" + "Sembunyikan novel". Hapus juga membersihkan id novel dari `shelves.novel_ids`. Kolom "Bab" & judul dialog = bab terbit; draf disebut terpisah ("Satu draf bab juga ikut terhapus.").
- 2026-12-23 — (15) Editor bab di route sendiri: `/dashboard/novel/[id]/bab/baru` dan `/bab/[babId]` (subfolder di bawah `novel/[id]/bab/`). Bab baru tersimpan → pindah ke URL bab dengan `?kabar=` (hanya teks kabar yang dikenal yang ditampilkan).
- 2026-12-23 — (15) Bab terbit tidak bisa dikembalikan ke draf (tombol jadi "Simpan perubahan"; server menolak `ALREADY_PUBLISHED`) — pembaca yang sudah membayar harus tetap bisa membaca. `published_at` diisi sekali saat pertama terbit. Terbit wajib ada naskah.
- 2026-12-23 — (15) Hapus bab (tidak ada di artboard, bagian dari CRUD build-plan): tombol "Hapus bab" + dialog konfirmasi, hanya untuk bab yang belum pernah dibuka pembaca (server juga menolak, FK RESTRICT cadangan).
- 2026-12-23 — (15) Jumlah kata dihitung di PostgreSQL (`regexp_split_to_array(body, '\s+')`, potongan kosong dibuang) — sama dengan `countWords()` di `lib/utils.ts` untuk penghitung editor. `novels.word_count` = jumlah kata bab terbit, dihitung ulang di transaksi yang sama setiap bab disimpan/dihapus (baris novel dikunci). `splitParagraphs()` dipindah ke `lib/utils.ts` (ruang baca & pratinjau editor memakai yang sama). `pgErrorCode()` dipindah ke `db/index.ts`.
- 2026-12-23 — (16) Urutan banner/rak: tombol naik/turun langsung tersimpan; seluruh daftar ditulis ulang `sort = 0..n-1` dalam satu transaksi (baris dikunci) sehingga `sort` ganda/berlubang ikut rapi. Item baru masuk urutan terakhir. Tanpa hapus banner/rak (artboard tidak punya; "disembunyikan tetap tersimpan").
- 2026-12-23 — (16) Isi rak (`shelves.novel_ids`, tanpa FK): server menolak id novel yang tidak ada dan duplikat; maks 30 novel per rak. Novel tersembunyi boleh dipilih (ditandai "Tersembunyi"/"(tersembunyi)") tetapi tidak tampil di Beranda. Pratinjau form banner memakai `BannerCardContent` dari `BannerCarousel` (tampilan sama persis dengan Beranda).
- 2026-12-23 — (17) Genre: tambah & ganti nama saja (artboard tidak punya hapus; `novels.genre_id` ON DELETE SET NULL). Nama kembar ditolak tanpa beda huruf besar/kecil — dicek langsung saat mengetik (client) dan ulang di server (+ unique index). Maks 40 karakter. `moveItem()` dipindah ke `lib/data/ordering.ts` (dipakai banner, rak, genre, paket).
- 2026-12-23 — (17) Paket koin: tanpa hapus (nonaktifkan saja — artboard tidak punya hapus). Batas: koin 1–100.000, bonus 0–100.000, harga Rp1–Rp100.000.000, label ≤16 (kosong → null). Warna label hijau = paket aktif termurah per koin (sama dengan Dompet). "Cukup untuk N bab" di form memakai `typicalChapterPrice()` (harga bab berbayar terbit paling sering, diekstrak dari `getWallet`), bukan angka 25 dari mock. Action paket di `actions/packages.ts` (admin), terpisah dari `actions/coins.ts` (pembaca).
- 2026-12-23 — (18) Koreksi saldo = baris `adjustment` baru (`adjustBalance` di `lib/data/coins.ts`): baris pembaca dikunci, saldo dihitung ulang di transaksi, hasil < 0 ditolak. `ref = adj:<requestId>` (uuid dibuat sekali per dialog) → kirim ulang tidak mencatat dua kali. Alasan wajib (≤200), jumlah 1–99.999; alasan tampil di riwayat Dompet pembaca.
- 2026-12-23 — (18) Pembaca anonim ditampilkan "Pembaca anonim" + "Perangkat #<6 karakter awal id>" (email placeholder Better Auth tidak pernah tampil). Admin tidak ikut daftar. Pembaca & transaksi: terbaru dulu, 50 baris per muat (`?tampil=`, maks 1000) — artboard Pembaca tidak punya tombol muat, ditambahkan karena pembaca anonim bisa ribuan. Saldo & jumlah bab dibuka diagregasi hanya untuk id di halaman itu.
- 2026-12-23 — (18) Transaksi hanya baca. Saringan tipe lewat `?tipe=isi-koin|bonus-paket|bonus-harian|buka-bab|koreksi` (link, bukan state). Kolom waktu "Waktu (WIB)" — artboard menulis WITA, tetapi seluruh app memakai Asia/Jakarta (bonus harian, riwayat); konsisten WIB. Referensi dirangkai dari data ledger (bab/novel, bundel dari `note`, paket asal bonus lewat ref topup yang sama, order simulasi disingkat 8 karakter).
- 2026-12-23 — (19) Moderasi: Setujui (→ `approved`), Sembunyikan (→ `hidden`), Hapus (DELETE permanen + dialog konfirmasi; komentar bukan catatan uang). Status bisa bolak-balik (tampil ↔ disembunyikan); tombol yang sama dengan status sekarang tidak ditampilkan. Tab = link `?tab=semua` (default Menunggu), terbaru dulu, 50 per muat. Waktu relatif dihitung di server lalu dikirim sebagai teks (hindari selisih hidrasi).
- 2026-12-23 — (20) Pengaturan disimpan semua sekaligus (upsert per kunci dalam satu transaksi) setelah divalidasi `appSettingsSchema`; teks di-trim di server. Batas dipindah ke `SETTINGS_LIMITS` di `lib/settings.ts` (dipakai form & zod). Keterangan "butuh N hari untuk membuka satu bab" dan contoh diskon memakai `typicalChapterPrice()` (bukan 25 dari mock); diskon 0% = bundel tidak ditawarkan. Toast "Tersimpan…" tetap sampai ditutup atau isian diubah (sesuai artboard). Token baru `--shadow-toast`.
- 2026-12-23 — (21) Judul tab = `<judul halaman> · <nama aplikasi>` (template di root `generateMetadata`), deskripsi = slogan; nama & slogan dibaca lewat `getAppIdentity()` (`"use cache"`, tag `settings`, profil `minutes`) yang juga dipakai `app/manifest.ts`. `saveSettingsAction` memanggil `updateTag("settings")`. Judul statis ditambah ke Jelajah, Rak, Dompet, Komentar; detail novel & ruang baca sengaja tetap nama aplikasi (judul novel 18+ tidak muncul di tab sebelum gerbang). `theme_color`/`background_color` manifest & `viewport.themeColor` = nilai token `--primary`/`--background` (manifest tidak bisa membaca CSS var). Audit: tidak ada harga/promosi/nama aplikasi yang ditulis mati di komponen.
- 2026-12-23 — (21) Ikon PWA dan halaman 404/galat belum dibuat: tidak ada artboard (aturan referensi desain). Tanpa ikon 192/512 px browser belum menawarkan pemasangan; manifest sudah siap menerima `icons`.
- 2026-12-23 — (21) Ikon & halaman 404/galat dibuat tanpa artboard atas izin user (opsi b: ui-rules + ui-tokens). Ikon = buku terbuka #fff9f8 di atas --primary, tanpa huruf (nama aplikasi bisa diganti); manifest punya 192, 512, dan maskable 512. Menggantikan catatan (21) sebelumnya bahwa ikon/404 belum dibuat dan catatan (07) soal 404 bawaan Next.
- 2026-12-23 — (21) 404 root (`app/not-found.tsx`) melayani URL tak dikenal dan notFound() di dashboard — sengaja tidak ada not-found di bawah `dashboard/(panel)` agar non-admin tidak pernah melihat sidebar. 404 pembaca (`app/(reader)/not-found.tsx`) tampil di dalam shell, jadi pengunjung yang belum lolos gerbang usia tetap melihat gerbang (ada/tidaknya novel tidak bocor). error.tsx di `(reader)` dan `dashboard/(panel)` (di dalam layout yang sudah requireAdmin) + global-error; pesan galat asli tidak pernah ditampilkan.
- 2026-12-23 — (14) Setelah setiap perubahan dashboard: `revalidatePath("/", "layout")` — pembaca langsung melihat judul/visibilitas baru.
- 2026-12-23 — (13) Rentang tanggal lewat search params `?rentang=7|30|kustom&dari&sampai` (default 30 hari, hari kalender Asia/Jakarta, `resolveDateRange` di `lib/dates.ts`); funnel default = novel pertama (abjad) yang punya bab terbit.
