# Project Overview

Sumber: `docs/prd-kisahrasa.md` (PRD, 20 Des 2026) dan `docs/prototipe-kisahrasa.md`. Jika ada konflik, PRD menang — kecuali keputusan teknis yang tercatat di `progress-tracker.md` (mis. tidak memakai Supabase).

---

## Tentang Project

**Kisahrasa** (nama sementara) adalah platform baca novel romansa dewasa berbahasa Indonesia, berbentuk web mobile-first yang bisa dipasang di HP (PWA). Pembaca menikmati beberapa bab awal gratis, lalu membuka bab berikutnya dengan koin — per bab, atau semua bab sisa sekaligus dengan diskon.

Rilis pertama hanya punya satu penulis: pemilik platform, yang juga editor dan admin. Semua yang tampil di aplikasi pembaca (novel, bab, harga, banner, rak, paket koin, teks disclaimer, bonus harian) dikelola dari dashboard tanpa menyentuh kode. Model data sudah menyediakan `author_id` agar penulis lain bisa ditambahkan nanti.

Tiga tujuan rilis pertama:

1. Pembaca bisa menemukan cerita, membaca, dan membayar tanpa bantuan admin.
2. Pemilik bisa mengubah semua yang tampil di aplikasi lewat dashboard.
3. Data cukup untuk menjawab: **di bab berapa pembaca mau membayar, dan di bab berapa mereka berhenti.**

---

## Masalah yang Diselesaikan

Pembaca romansa Indonesia terbiasa dengan model bab berbayar (GoodNovel dsb.), tetapi sering merasa terjebak: harga baru terasa mahal setelah masuk jauh ke cerita. Kisahrasa meniru mekanik yang terbukti (bab terkunci, penemuan lewat genre/trope) sambil transparan soal biaya: harga rupiah ditulis di sebelah jumlah koin, dan halaman detail menampilkan total biaya sampai bab terakhir. Tidak ada iklan layar penuh.

Bagi pemilik, platform sendiri berarti kontrol penuh atas katalog, harga, dan data perilaku pembaca — tanpa bagi hasil ke platform lain.

---

## Halaman (Pages)

**Aplikasi pembaca** (route group `(reader)`, bottom navigation):

```
/                          → Beranda: banner + rak (isi & urutan dari dashboard)
/jelajah                   → Cari judul/tag, saring per genre
/novel/[slug]              → Detail: sampul, label 18+, sinopsis, tag, status, jumlah kata, daftar bab, biaya sisa (koin + rupiah), komentar
/baca/[novelSlug]/[no]     → Ruang baca: ukuran huruf, tema terang/krem/gelap, posisi terakhir, disclaimer di akhir bab, layar buka bab bila terkunci
/rak                       → Rak saya: novel yang disimpan + tombol lanjut baca
/dompet                    → Saldo, paket koin, bonus harian, riwayat transaksi
/masuk                     → (rilis tertutup) Masuk dengan Google atau nomor WhatsApp
(overlay)                  → Gerbang usia — muncul sebelum konten apa pun
```

**Dashboard pengelolaan** (`/dashboard`, owner saja, sidebar):

```
/dashboard/login           → Login owner
/dashboard                 → Ringkasan: bab dibuka, koin terpakai, pengisian, komentar menunggu, funnel per bab
/dashboard/novel           → Daftar + form novel (judul, sinopsis, genre, tag, label usia, status, sampul, tampil/sembunyi)
/dashboard/novel/[id]/bab  → Daftar + editor bab (nomor, judul, naskah, harga, draf/terbit, pratinjau)
/dashboard/banner          → Novel diangkat, judul, kalimat ajakan, urutan, tampil
/dashboard/rak             → Judul rak, isi novel, urutan, tampil
/dashboard/genre           → Nama & urutan
/dashboard/paket-koin      → Koin, bonus, harga rupiah, label, urutan
/dashboard/pembaca         → Nama, saldo, bab dibuka, status usia, koreksi saldo
/dashboard/transaksi       → Pengisian, pemakaian, bonus (read-only)
/dashboard/komentar        → Setujui, sembunyikan, hapus
/dashboard/pengaturan      → Nama aplikasi, slogan, teks gerbang usia, disclaimer, bonus harian, diskon bundel
```

---

## Navigasi

- **Pembaca (mobile-first):** bottom navigation 4 item — Beranda, Jelajah, Rak, Dompet. Saldo koin tampil di header. Ruang baca menyembunyikan bottom nav (mode fokus) dengan toolbar atas (kembali, pengaturan bacaan) dan navigasi bab sebelum/berikutnya di bawah. Di desktop, konten dibatasi lebar kolom HP (≈ 480px) di tengah.
- **Dashboard (desktop-first):** sidebar kiri berisi semua menu di atas; di mobile sidebar menjadi drawer.

---

## Alur User Inti (Core User Flow)

**Pembaca — dari pertama masuk sampai membayar:**

1. Pertama membuka aplikasi → gerbang usia (teks dari settings). Konfirmasi 18+ → sesi pembaca anonim dibuat, `age_confirmed_at` tercatat. Menolak → tidak ada konten yang tampil.
2. Memilih novel dari banner, rak beranda, atau pencarian di Jelajah.
3. Membaca bab gratis (harga 0) tanpa mendaftar. Progress & posisi terakhir tersimpan di sesi anonim.
4. Di bab terkunci pertama: hanya cuplikan pembuka yang dikirim server, lalu layar buka bab menampilkan harga dalam koin + rupiah, pilihan buka satu bab atau semua sisa (diskon), dan saldo.
   - Prototipe: bisa langsung lanjut dengan koin bonus / pembelian simulasi.
   - Rilis tertutup: pembaca diminta mendaftar (Google/WhatsApp) sebelum mengisi koin dengan uang; data sesi anonim ikut pindah ke akun.
5. Saldo kurang → diarahkan ke Dompet: ambil bonus harian atau beli paket (prototipe: simulasi; rilis tertutup: QRIS).
6. Bab terbuka permanen, pembaca kembali ke bab tersebut dan pembacaan langsung berlanjut.

**Owner:**

1. Login di `/dashboard/login`.
2. Buat novel → tulis bab sebagai draf → pratinjau → tentukan harga (0 = gratis) → terbitkan.
3. Atur banner, rak, genre, paket koin, pengaturan. Perubahan langsung tampil di aplikasi pembaca.
4. Pantau ringkasan & funnel per bab; moderasi komentar; koreksi saldo bila perlu (tercatat sebagai transaksi baru).

**Redirect:**

- Belum konfirmasi usia → semua route pembaca menampilkan gerbang usia.
- `/dashboard/*` tanpa sesi admin → `/dashboard/login`. Sesi pembaca biasa → 404.
- Bab draf / novel tersembunyi → 404 bagi pembaca.

---

## Fitur Utama

### MVP — Fase Prototipe (semua alur bisa dicoba, pembayaran simulasi, satu novel contoh)

1. Gerbang usia + label 18+ di sampul & detail
2. Beranda (banner + rak dari dashboard)
3. Jelajah (cari judul/tag, filter genre)
4. Detail novel (sinopsis, tag, status, jumlah kata, daftar bab, biaya sisa koin + rupiah)
5. Ruang baca (ukuran huruf, tema terang/krem/gelap, posisi terakhir, disclaimer akhir bab)
6. Gate bab terkunci di server (hanya cuplikan dikirim)
7. Dompet: saldo dari ledger, paket koin, pembelian simulasi, bonus harian, riwayat
8. Buka bab per bab / semua sisa dengan diskon, atomik & tahan ketukan ganda
9. Rak saya + lanjut baca
10. Komentar (tampil setelah disetujui)
11. Pencatatan event baca untuk funnel (bab dilihat, bab selesai, layar buka bab tampil, bab dibuka)
12. Dashboard lengkap: Ringkasan, Novel, Bab, Banner, Rak beranda, Genre, Paket koin, Pembaca, Transaksi, Komentar, Pengaturan
13. PWA bisa dipasang di HP

### Fase Rilis Tertutup

14. Akun: masuk dengan Google atau nomor WhatsApp (OTP), link dari sesi anonim
15. Pembayaran QRIS lewat gateway lokal (webhook, idempoten)
16. Notifikasi bab baru dari novel yang disimpan
17. Deployment produksi + backup terjadwal
18. Konten: tiga novel, masing-masing minimal 20 bab; diuji minimal 300 pembaca

### Fase Berikutnya (di luar build plan saat ini)

- Rilis publik web — setelah opini hukum tertulis ada dan minimal satu novel tamat
- Aplikasi Android dengan Expo — setelah pembaca web terbukti mau membayar
- Penulis lain: pendaftaran, kontrak, bagi hasil

### Angka awal (usulan untuk diuji, di-seed lalu bisa diubah dari dashboard)

| Paket | Harga |
| --- | --- |
| 100 koin | Rp15.000 |
| 300 koin | Rp42.000 |
| 700 koin | Rp89.000 |
| 1.500 koin | Rp179.000 |

Harga bab default 25 koin; 2–5 bab pertama gratis; diskon bundel 20%; bonus harian 10 koin. Rupiah per bab ditampilkan sebagai rentang dari harga per koin termurah s.d. termahal di paket aktif (mis. 25 koin ≈ Rp2.980–Rp3.750).

### Ukuran keberhasilan rilis tertutup (harus bisa dihitung dari data)

| Ukuran | Target awal |
| --- | --- |
| Pembaca bab 1 yang sampai ke bab terkunci pertama | 40% |
| Pembaca di bab terkunci yang membuka bab itu | 15% |
| Pembaca yang mengisi koin dengan uang | 3% |
| Pembaca yang kembali dalam 7 hari | 25% |

### Kebijakan konten (memengaruhi produk)

- Romansa dewasa tanpa adegan seks eksplisit; tokoh romantis 18+ dan usianya disebut; persetujuan jelas; tidak ada tokoh dari orang nyata.
- Katalog mencampur romansa umum dan 18+; banner tidak mengangkat sisi sensual (kebijakan Google Play).
- Disclaimer dipasang di akhir setiap bab (teks dari dashboard).

---

## Di Luar Scope (Out of Scope)

- Pendaftaran penulis, kontrak, bagi hasil, multi-penulis di dashboard (hanya kolom `author_id` yang disiapkan)
- Aplikasi Android/iOS native (Expo) — hanya PWA
- Iklan dalam bentuk apa pun, termasuk iklan layar penuh
- Langganan / VIP / baca tanpa batas, kupon, referral, event check-in bertingkat
- Pembayaran selain QRIS (kartu, e-wallet terpisah, pulsa) dan pembelian koin lewat Google Play Billing
- Push notification native & email marketing (notifikasi rilis tertutup cukup in-app; web push opsional)
- Multi-bahasa — UI hanya Bahasa Indonesia
- Editor naskah kaya (WYSIWYG) — naskah teks polos dengan paragraf
- Rekomendasi otomatis / algoritma personalisasi; rak beranda dikurasi manual
- Ulasan berbintang & balasan komentar bertingkat
- Supabase (keputusan teknis: PostgreSQL + Drizzle + Better Auth)
