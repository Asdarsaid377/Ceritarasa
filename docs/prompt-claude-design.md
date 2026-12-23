# Prompt Claude Design — Kisahrasa

Cara pakai:

1. Buka Claude Design, buat satu project "Kisahrasa".
2. Tempel **Prompt 0 (Konteks & sistem desain)** lebih dulu. Tunggu sampai sistem desainnya jadi, lalu setujui atau revisi.
3. Tempel Prompt 1–5 satu per satu, di project yang sama, supaya semua layar memakai sistem desain yang sama.
4. Export setiap layar sebagai PNG dengan nama file persis seperti di daftar "File export" tiap prompt, lalu taruh di `context/designs/`.
5. Minta Prompt 6 terakhir: ringkasan token (hex) untuk diisi ke `context/ui-tokens.md`.

Satu batch per prompt sengaja dipilih: layar yang terlalu banyak dalam satu permintaan biasanya hasilnya dangkal.

---

## Prompt 0 — Konteks & sistem desain

```text
Kamu mendesain Kisahrasa (nama sementara), platform baca novel romansa dewasa berbahasa Indonesia. Bentuknya web mobile-first yang bisa dipasang di HP (PWA). Seluruh teks UI dalam Bahasa Indonesia.

MODEL BISNIS
Pembaca membaca 2–5 bab awal gratis, lalu membuka bab berikutnya dengan koin: per bab, atau semua bab sisa sekaligus dengan diskon 20%. Koin dibeli per paket (QRIS) atau didapat dari bonus harian 10 koin. Harga 1 bab = 25 koin, dan harga rupiah SELALU ditulis di sebelah koin (mis. "25 koin · ≈ Rp2.980–Rp3.750"). Ini pembeda utama dari GoodNovel: biaya transparan, tidak ada iklan layar penuh, tidak ada pop-up promosi.

PENGGUNA
1. Pembaca 18+, sebagian besar perempuan 20–40 tahun, membaca di HP sebelum tidur, sering sekali pegang (satu tangan).
2. Pemilik platform: satu orang yang merangkap penulis, editor, dan admin. Memakai dashboard di laptop, kadang di HP.

KARAKTER VISUAL
- Hangat, elegan, dan tenang — seperti toko buku independen, bukan aplikasi kasino koin. Hindari emas berkilau, efek confetti, dan warna neon.
- Romansa yang berkelas, tidak sensual: kebijakan Google Play meminta banner dan beranda tidak mengangkat sisi sensual. Katalog mencampur romansa umum dan 18+.
- Tipografi bacaan adalah prioritas: naskah bab harus nyaman dibaca lama (serif yang bagus untuk body teks bab; sans yang bersih untuk UI). Font harus tersedia di Google Fonts.
- Label "18+" kecil dan jelas di sampul dan halaman detail novel, bukan elemen dekoratif besar.

DUA PERMUKAAN
A. Aplikasi pembaca — mobile-first, lebar desain 390px. Di desktop, konten tetap satu kolom ≈480px di tengah layar dengan latar di kiri-kanannya. Navigasi bawah 4 item: Beranda, Jelajah, Rak, Dompet. Header berisi nama aplikasi + saldo koin. Ruang baca menyembunyikan navigasi bawah (mode fokus).
B. Dashboard pemilik — desktop-first, lebar desain 1440px, sidebar kiri berisi semua menu. Di mobile (390px) sidebar menjadi drawer. Gaya dashboard boleh lebih netral/fungsional, tetapi memakai sistem warna & font yang sama dengan aplikasi pembaca.

SISTEM DESAIN YANG DIMINTA
Buat sistem desain dulu sebelum layar apa pun. Kode aplikasinya memakai shadcn/ui + Tailwind v4, jadi nama token warna HARUS memakai nama ini (beri nilai hex untuk masing-masing):
background, foreground, card, card-foreground, popover, popover-foreground, surface-secondary, primary, primary-hover, primary-foreground, primary-soft, secondary, secondary-foreground, muted, muted-foreground, text-secondary, accent, accent-foreground (accent = latar hover item menu, BUKAN warna brand), border, input, ring, destructive, destructive-soft, success, success-soft, warning, warning-soft, info, info-soft.
Tambahan khusus ruang baca, tiga tema: reader-bg + reader-fg untuk tema Terang, Krem, dan Gelap. Mode gelap HANYA ada di ruang baca, bukan untuk seluruh aplikasi.
Juga tentukan: font UI + font bacaan, skala tipografi (heading, body, kecil), radius dasar, spacing, gaya tombol (primary, outline, secondary, ghost, destructive), input, badge (18+, Gratis, Terkunci, Terbuka, status novel), kartu novel, dan sheet/bottom sheet.
Kontras teks minimal WCAG AA. Target sentuh minimal 44px di aplikasi pembaca.

ATURAN KONTEN
- Semua teks promosi, harga, nama aplikasi, slogan, teks gerbang usia, disclaimer, urutan rak, dan paket koin berasal dari dashboard — jadi desainnya harus tahan teks yang lebih panjang/pendek dari contoh.
- Setiap daftar wajib punya empty state (teks singkat + ikon opsional + tombol aksi bila logis). Konten yang dimuat punya skeleton loading.
- Pesan error ramah dalam Bahasa Indonesia, tanpa kode error teknis.

DATA CONTOH (pakai ini, jangan lorem ipsum)
- Nama aplikasi: Kisahrasa. Slogan: "Novel romansa dewasa, satu bab lagi sebelum tidur."
- Teks gerbang usia: "Kisahrasa berisi cerita romansa untuk pembaca dewasa. Dengan melanjutkan, kamu menyatakan berusia 18 tahun atau lebih."
- Disclaimer akhir bab: "Cerita ini fiksi. Seluruh tokoh berusia 18 tahun ke atas. Kemiripan dengan orang, tempat usaha, atau peristiwa nyata hanyalah kebetulan."
- Novel 1: "Kontrak di Ujung Losari" — 18+, Romansa Modern, status Berlanjut, tag: kontrak, CEO, Makassar, slow burn, warisan keluarga. Sinopsis: "Nadia Halim (27) hanya ingin mempertahankan kafe peninggalan neneknya di ujung Pantai Losari. Lalu Arga Wiranata (31), direktur pengembang terbesar di Makassar, datang membawa kontrak dua puluh tiga halaman. Halaman terakhirnya ditulis tangan oleh nenek Nadia sendiri, sepuluh tahun lalu." Bab: 1 Kafe di Ujung Losari (gratis), 2 Dua Puluh Tiga Halaman (gratis), 3 Janji yang Tidak Pernah Diceritakan (25 koin), 4 Garis di Atas Kertas (25), 5 Hujan di Anjungan (25), 6 Rapat Dewan (25).
- Novel 2: "Kabin Nomor Tujuh" — umum, Misteri Romantis, status Segera terbit, tag: kapal, misteri, pelayaran. Sinopsis: "Kabin itu kosong sejak kapal berangkat. Setidaknya begitu menurut daftar penumpang, sampai seseorang menjawab ketukan Sari di malam kedua pelayaran."
- Tambahkan 4–6 judul novel fiktif lain (campuran umum & 18+) agar rak dan grid terlihat penuh.
- Genre: Romansa Modern, Romansa Kantor, Misteri Romantis, Drama Keluarga.
- Banner: "Dua puluh tiga halaman, satu rahasia" — ajakan "Baca dua bab pertama gratis".
- Rak beranda: "Mulai dari sini", "Segera terbit".
- Paket koin: 100 koin Rp15.000; 300 koin Rp42.000 (label "Populer"); 700 koin Rp89.000; 1.500 koin Rp179.000 (label "Paling hemat").
- Contoh biaya: 20 bab sisa × 25 koin = 500 koin, atau 400 koin lewat bundel (hemat 20%).
- Sampul novel: ilustrasi/fotografi suasana (pantai, kafe, kapal, kota malam), bukan figur sensual.

Langkah pertama: tunjukkan sistem desain (palet dengan nama token di atas, tipografi, komponen dasar, tiga tema ruang baca) dalam satu halaman. Jangan membuat layar aplikasi dulu.
```

---

## Prompt 1 — Pembaca: masuk & penemuan cerita

```text
Pakai sistem desain yang sudah disetujui. Desain layar aplikasi pembaca berikut di 390px (mobile). Untuk Beranda, buat juga versi desktop 1440px yang menampilkan kolom ≈480px di tengah.

1. Gerbang usia — overlay sebelum konten apa pun. Nama aplikasi, slogan, teks gerbang usia, dua tombol: "Saya 18 tahun ke atas" dan "Keluar". Plus layar setelah memilih "Keluar": pesan singkat tanpa konten apa pun.
2. Beranda — header (nama aplikasi + saldo koin, mis. "20 koin"), carousel banner (judul banner + kalimat ajakan + sampul novel yang diangkat), lalu rak horizontal ("Mulai dari sini", "Segera terbit") berisi kartu novel: sampul, judul, label 18+, status (Berlanjut / Tamat / Segera terbit). Navigasi bawah 4 item, Beranda aktif.
   State tambahan: Beranda kosong (belum ada rak), dan skeleton loading.
3. Jelajah — kotak cari (judul atau tag), chip genre yang bisa digulir horizontal, daftar hasil (sampul kecil, judul, genre, tag, label 18+, status). Contoh: pencarian "CEO" menemukan "Kontrak di Ujung Losari".
   State tambahan: hasil kosong ("Tidak ada novel untuk 'xyz'") dengan tombol hapus pencarian.
4. Detail novel — sampul besar, label 18+, judul, status, jumlah kata, genre, tag, sinopsis (bisa dibuka-tutup bila panjang), tombol utama "Baca bab 1" (atau "Lanjut baca bab 4" bila sudah pernah baca) + tombol "Simpan" ke rak. Ringkasan biaya sisa: "4 bab terkunci · 100 koin (≈ Rp11.900–Rp15.000) · Bundel 80 koin". Daftar bab dengan ikon: Gratis, Terbuka (sudah dibeli), Terkunci + harga koin. Bagian komentar di bawah (lihat Prompt 3 untuk detail komentar; di sini cukup 2 komentar contoh + tombol "Tulis komentar").
   Varian: novel "Segera terbit" tanpa bab.

File export:
age-gate.png, age-gate-exit.png, beranda-mobile.png, beranda-desktop.png, beranda-empty.png, beranda-loading.png, jelajah.png, jelajah-empty.png, novel-detail.png, novel-detail-coming-soon.png
```

---

## Prompt 2 — Pembaca: ruang baca & buka bab

```text
Pakai sistem desain yang sudah disetujui. Desain layar aplikasi pembaca berikut di 390px.

1. Ruang baca — mode fokus tanpa navigasi bawah. Toolbar atas: kembali, judul novel + "Bab 2 · Dua Puluh Tiga Halaman", tombol pengaturan bacaan. Teks bab beberapa paragraf (tulis sendiri paragraf romansa yang sopan, berlatar kafe di Pantai Losari, Makassar). Di akhir bab: disclaimer (teks dari Prompt 0), lalu navigasi "Bab sebelumnya" / "Bab berikutnya". Indikator progres baca tipis di atas.
   Buat tiga varian tema: Terang, Krem, Gelap.
2. Panel pengaturan bacaan (bottom sheet) — ukuran huruf (A- / A+ dengan pratinjau), pilihan tema Terang / Krem / Gelap.
3. Bab terkunci — toolbar sama, cuplikan 2 paragraf pertama yang memudar, lalu kartu kunci: "Bab 3 terkunci", harga "25 koin · ≈ Rp2.980–Rp3.750", saldo pembaca saat ini, tombol "Buka bab ini". Tidak boleh terasa seperti paywall agresif.
4. Bottom sheet buka bab — dua pilihan: "Buka bab 3 saja — 25 koin" dan "Buka semua 4 bab sisa — 80 koin (hemat 20%)". Saldo saat ini dan saldo setelah membuka. Tombol konfirmasi.
   Varian saldo kurang: pilihan yang tidak terjangkau diberi tanda, pesan "Saldo kurang 5 koin", CTA "Ambil bonus harian" dan "Isi koin" yang mengarah ke Dompet.
   Varian sukses: transisi singkat lalu isi bab langsung tampil (cukup satu frame "Bab terbuka" yang ringan, tanpa confetti).

File export:
reader-light.png, reader-cream.png, reader-dark.png, reader-settings.png, chapter-locked.png, unlock-sheet.png, unlock-sheet-insufficient.png, unlock-success.png
```

---

## Prompt 3 — Pembaca: dompet, rak, komentar, akun

```text
Pakai sistem desain yang sudah disetujui. Desain layar aplikasi pembaca berikut di 390px.

1. Dompet — kartu saldo besar ("20 koin"), tombol bonus harian ("Ambil 10 koin hari ini"; varian sudah diambil: "Bonus berikutnya besok"), daftar paket koin (jumlah koin, bonus bila ada, harga rupiah, label Populer / Paling hemat), riwayat transaksi (Bonus harian +10, Buka bab 3 −25, Isi koin +300, Koreksi saldo +5 dengan alasan). Di prototipe pembayaran disimulasikan: tampilkan pita kecil "Mode prototipe — pembayaran simulasi".
   Varian riwayat kosong.
2. Pembayaran QRIS (rilis berikutnya) — layar setelah memilih paket: kode QR, nominal, batas waktu bayar, status "Menunggu pembayaran"; lalu varian "Pembayaran berhasil, 300 koin masuk".
3. Rak saya — daftar novel tersimpan: sampul, judul, "Terakhir dibaca: Bab 4 · Garis di Atas Kertas", progres, tombol "Lanjut baca". Navigasi bawah, Rak aktif. Varian kosong dengan CTA ke Jelajah.
4. Komentar di detail novel — daftar komentar yang disetujui (nama, waktu relatif, isi). Form kirim komentar dengan batas karakter. Komentar milik pembaca sendiri yang masih menunggu moderasi tampil dengan label "Menunggu persetujuan" (hanya terlihat olehnya).
5. Masuk (rilis berikutnya) — layar /masuk: "Masuk dengan Google" dan "Masuk dengan nomor WhatsApp" (input nomor → layar OTP 6 digit). Penjelasan singkat: progres baca dan koin di perangkat ini ikut pindah ke akun. Juga prompt kecil di layar buka bab: "Daftar dulu sebelum isi koin agar koinmu aman".
6. Notifikasi (rilis berikutnya) — ikon lonceng di header dengan titik, daftar notifikasi "Bab 7 'Kontrak di Ujung Losari' sudah terbit". Varian kosong.

File export:
dompet.png, dompet-empty.png, dompet-qris.png, dompet-qris-success.png, rak.png, rak-empty.png, komentar.png, masuk.png, masuk-otp.png, notifikasi.png
```

---

## Prompt 4 — Dashboard: login, ringkasan, konten

```text
Pakai sistem desain yang sudah disetujui, gaya dashboard yang fungsional. Desain di 1440px, plus versi 390px untuk Login dan Ringkasan (sidebar menjadi drawer).

Sidebar (urutan menu): Ringkasan, Novel, Banner, Rak beranda, Genre, Paket koin, Pembaca, Transaksi, Komentar (dengan badge jumlah menunggu), Pengaturan. Di bawah: nama pemilik + Keluar.

1. Login pemilik (/dashboard/login) — form sederhana: email, kata sandi, tombol Masuk, pesan error "Email atau kata sandi salah". Tidak ada tombol daftar (pendaftaran ditutup).
2. Ringkasan — filter rentang tanggal (7 hari / 30 hari / kustom). Kartu angka: Bab dibuka, Koin terpakai, Pengisian (rupiah), Komentar menunggu. Tabel funnel per bab untuk satu novel (pilih novel): kolom Bab, Pembaca melihat, Layar buka tampil, Dibuka, Lanjut ke bab berikutnya, dengan bar persentase — tujuannya menjawab "di bab berapa pembaca membayar dan di bab berapa mereka berhenti".
3. Novel — tabel (sampul kecil, judul, genre, status, label usia, jumlah bab, tampil/sembunyi toggle, aksi). Form novel (halaman atau sheet samping): judul, slug, sinopsis, genre, tag (input chip), label usia (Umum / 18+), status, upload sampul (jpg/png/webp maks 2 MB) dengan pratinjau, toggle tampil.
   Dialog hapus: "Hapus 'Kontrak di Ujung Losari'? 6 bab ikut terhapus." Varian ditolak: "Novel ini sudah dibeli pembaca. Sembunyikan saja agar akses mereka tetap ada."
4. Bab — daftar bab per novel (no, judul, harga, status Draf/Terbit, tanggal terbit, jumlah kata). Editor bab: nomor, judul, naskah (textarea besar, teks polos, paragraf dipisah baris kosong, hitungan kata), harga koin (0 = gratis), tombol Simpan draf / Terbitkan, dan panel pratinjau yang meniru tampilan ruang baca.

File export:
dashboard-login.png, dashboard-login-mobile.png, dashboard-ringkasan.png, dashboard-ringkasan-mobile.png, dashboard-novel.png, dashboard-novel-form.png, dashboard-novel-delete.png, dashboard-bab.png, dashboard-bab-editor.png
```

---

## Prompt 5 — Dashboard: beranda, koin, pembaca, moderasi, pengaturan

```text
Pakai sistem desain dan sidebar dashboard yang sama. Desain di 1440px.

1. Banner — daftar banner (novel diangkat, judul, kalimat ajakan, urutan dengan tombol naik/turun, toggle tampil) + form.
2. Rak beranda — daftar rak (judul, jumlah novel, urutan naik/turun, toggle tampil) + form rak: judul dan pemilih isi novel yang bisa diurutkan.
3. Genre — tabel nama + urutan, form sebaris (inline) untuk tambah/ubah.
4. Paket koin — tabel (koin, bonus, harga rupiah, harga per koin yang dihitung otomatis, label, urutan, aktif) + form.
5. Pembaca — tabel (nama/kontak atau "Pembaca anonim", saldo, bab dibuka, status usia "Sudah konfirmasi"/"Belum", tanggal daftar). Dialog koreksi saldo: jumlah (+/−) dan alasan wajib, dengan catatan "Koreksi dicatat sebagai transaksi baru dan tidak bisa dihapus."
6. Transaksi — tabel read-only dengan filter tipe (Isi koin, Bonus paket, Bonus harian, Buka bab, Koreksi): waktu, pembaca, tipe, koin (+/− berwarna), rupiah, referensi. Tidak ada tombol hapus/ubah.
7. Komentar — tab "Menunggu" dan "Semua"; tiap komentar: novel, pembaca, isi, waktu, aksi Setujui / Sembunyikan / Hapus (hapus dengan dialog konfirmasi). Empty state antrean kosong.
8. Pengaturan — form: nama aplikasi, slogan, toggle gerbang usia + teks gerbang usia, disclaimer akhir bab, bonus harian (koin), diskon bundel (%). Tombol Simpan dengan notifikasi "Tersimpan. Aplikasi pembaca sudah diperbarui."

File export:
dashboard-banner.png, dashboard-rak.png, dashboard-genre.png, dashboard-paket-koin.png, dashboard-pembaca.png, dashboard-pembaca-koreksi.png, dashboard-transaksi.png, dashboard-komentar.png, dashboard-pengaturan.png
```

---

## Prompt 6 — Ringkasan token untuk developer

```text
Buat ringkasan sistem desain final untuk developer dalam bentuk teks (bukan gambar):
1. Tabel token warna dengan nama persis seperti di Prompt 0 dan nilai hex final, termasuk reader-bg / reader-fg untuk tema Terang, Krem, Gelap.
2. Nama font UI dan font bacaan (nama di Google Fonts) beserta weight yang dipakai.
3. Skala tipografi (ukuran, line-height, weight) untuk heading halaman, heading section, body UI, teks kecil, dan teks bab (per ukuran huruf di pengaturan bacaan).
4. Radius dasar, spacing utama, tinggi tombol dan input, lebar kolom aplikasi pembaca, lebar sidebar dashboard.
Jika ada nilai yang berubah selama revisi, pakai nilai yang dipakai di layar final.
```
