# PRD platform novel Kisahrasa

Dec 20, 2026 · @Asdar Said

## Ringkasan

Kisahrasa (nama sementara) adalah platform baca novel romansa dewasa berbahasa Indonesia. Pembaca menikmati bab awal gratis, lalu membuka bab berikutnya dengan koin.

Rilis pertama memakai satu penulis, yaitu pemilik platform. Karena itu kontrak penulis, bagi hasil, dan pendaftaran penulis tidak dibangun dulu, tetapi model datanya sudah menyediakan tempat untuk penulis lain.

Tiga tujuan rilis pertama:

- Pembaca bisa menemukan cerita, membaca, dan membayar tanpa bantuan admin.
- Pemilik bisa mengubah semua yang tampil di aplikasi lewat dashboard, tanpa menyentuh kode.
- Data cukup untuk menjawab satu pertanyaan bisnis: di bab berapa pembaca mau membayar, dan di bab berapa mereka berhenti.

## Pelajaran dari GoodNovel

Yang layak ditiru adalah mekanik bab terkunci dan penemuan cerita lewat trope. Yang layak dihindari adalah harga yang baru terasa mahal setelah pembaca masuk jauh.

| Yang ditemukan di GoodNovel | Keputusan untuk Kisahrasa |
| --- | --- |
| Koin dibeli per paket, lalu dipakai membuka satu bab atau satu bundel ([ulasan desain](https://screensdesign.com/showcase/goodnovel-stories-novels)) | Ditiru: buka per bab, atau semua bab sisa dengan diskon |
| Filter memakai tipe tokoh dan trope seperti CEO dan balas dendam ([ulasan desain](https://screensdesign.com/showcase/goodnovel-stories-novels)) | Ditiru: genre dan tag dikelola dari dashboard |
| Halaman detail menampilkan jumlah kata, status update, dan cuplikan ([ulasan desain](https://screensdesign.com/showcase/goodnovel-stories-novels)) | Ditiru, ditambah total biaya sampai bab terakhir |
| Iklan layar penuh muncul saat pengguna baru masuk ([ulasan desain](https://screensdesign.com/showcase/goodnovel-stories-novels)) | Tidak dipakai di rilis pertama |
| Pengulas mengeluhkan biaya koin per bab ([App Store](https://apps.apple.com/gb/app/id1503128132)) | Harga rupiah per bab ditulis di sebelah jumlah koin |

Pendapatan GoodNovel ditaksir pihak ketiga sekitar $4 juta sampai $5 juta per bulan. Angka itu taksiran dan sumbernya sendiri tidak konsisten, jadi jangan dipakai sebagai dasar proyeksi.

## Pengguna dan alur utama

Ada dua peran di rilis pertama: pembaca berusia 18 tahun ke atas, dan pemilik yang merangkap penulis, editor, dan admin.

Alur pembaca dari pertama masuk sampai membayar:

1. Pembaca menyatakan berusia 18 tahun ke atas.
2. Pembaca memilih novel dari banner, rak, atau pencarian.
3. Bab gratis dibaca tanpa perlu mendaftar.
4. Di bab terkunci pertama, pembaca melihat harga dalam koin dan rupiah, lalu mendaftar.
5. Koin diisi lewat QRIS atau bonus harian.
6. Bab terbuka permanen dan pembacaan langsung berlanjut.

Alur pemilik: tulis bab sebagai draf, pratinjau, tentukan harga, lalu terbitkan. Perubahan langsung tampil di aplikasi pembaca.

## Aplikasi pembaca

Kolom prototipe menunjukkan fitur yang sudah bisa dicoba sekarang.

| Fitur | Perilaku | Prototipe |
| --- | --- | --- |
| Gerbang usia | Muncul sebelum konten apa pun. Novel berlabel 18+ diberi tanda di sampul dan detail | Ada |
| Beranda | Banner dan rak, urutan dan isinya mengikuti dashboard | Ada |
| Jelajah | Cari judul atau tag, saring per genre | Ada |
| Detail novel | Sinopsis, tag, status, daftar bab, biaya sisa | Ada |
| Ruang baca | Ukuran huruf, latar terang, krem, atau gelap, dan posisi terakhir | Ada |
| Buka bab | Per bab atau semua sisa dengan diskon. Saldo kurang diarahkan ke dompet | Ada |
| Dompet | Saldo, paket koin, bonus harian, riwayat | Ada, pembayaran simulasi |
| Rak saya | Novel yang disimpan dan tombol lanjut baca | Ada |
| Komentar | Tampil setelah disetujui pemilik | Ada |
| Disclaimer | Muncul di akhir setiap bab, teksnya dari dashboard | Ada |
| Akun | Masuk dengan Google atau nomor WhatsApp | Rilis pertama |
| Notifikasi | Bab baru dari novel yang disimpan | Rilis pertama |

Bab terkunci tidak boleh dikirim ke perangkat sebelum dibuka. Server hanya mengirim cuplikan pembuka, sehingga isi bab tidak bisa diambil dari kode halaman.

## Dashboard pengelolaan

Semua yang dilihat pembaca berasal dari menu di bawah ini. Tidak ada teks promosi, harga, atau urutan rak yang ditulis mati di kode.

| Menu | Yang dikelola | Yang berubah di aplikasi |
| --- | --- | --- |
| Ringkasan | Bab dibuka, koin terpakai, pengisian, komentar menunggu | Tidak ada, hanya laporan |
| Novel | Judul, sinopsis, genre, tag, label usia, status, sampul, tampil atau sembunyi | Kartu dan halaman detail |
| Bab | Nomor, judul, naskah, harga koin, draf atau terbit | Daftar bab dan ruang baca |
| Banner | Novel yang diangkat, judul, kalimat ajakan, urutan | Bagian atas beranda |
| Rak beranda | Judul rak, isi, urutan | Rak di beranda |
| Genre | Nama dan urutan | Saringan di halaman jelajah |
| Paket koin | Jumlah koin, bonus, harga rupiah, label | Dompet |
| Pembaca | Nama, saldo, bab yang sudah dibuka | Saldo dan akses pembaca |
| Transaksi | Pengisian, pemakaian, dan bonus koin | Riwayat di dompet |
| Komentar | Setujui, sembunyikan, hapus | Komentar di halaman novel |
| Pengaturan | Nama aplikasi, slogan, gerbang usia, disclaimer, bonus harian, diskon bundel | Seluruh aplikasi |

Aturan pengaman:

- Menghapus novel meminta konfirmasi dan menyebut jumlah bab yang ikut terhapus.
- Mengubah harga bab tidak mencabut akses pembaca yang sudah membukanya.
- Transaksi tidak bisa dihapus. Koreksi saldo selalu membuat catatan baru.

## Koin dan harga

Harga awal satu bab adalah 25 koin, setara Rp2.980 sampai Rp3.750 tergantung paket. Semua angka di bagian ini adalah usulan untuk diuji, bukan hasil riset pasar.

| Paket | Harga | Harga per koin | Bab yang bisa dibuka |
| --- | --- | --- | --- |
| 100 koin | Rp15.000 | Rp150 | 4 |
| 300 koin | Rp42.000 | Rp140 | 12 |
| 700 koin | Rp89.000 | Rp127 | 28 |
| 1.500 koin | Rp179.000 | Rp119 | 60 |

- Dua sampai lima bab pertama gratis, berakhir tepat di titik cerita yang membuat penasaran.
- Membuka semua bab sisa mendapat diskon 20%.
- Bonus harian 10 koin, sehingga pembaca gratis bisa membuka satu bab tiap tiga hari.
- Contoh novel 25 bab dengan 5 bab gratis: 20 bab × 25 koin = 500 koin, atau 400 koin lewat bundel. Dengan paket 700 koin, itu sekitar Rp51.000 untuk satu novel tamat.

## Model data

Saldo tidak disimpan sebagai angka yang bebas diubah. Saldo adalah jumlah semua baris di `coin_ledger`, sehingga setiap koin punya asal dan tujuan.

| Tabel | Kolom utama |
| --- | --- |
| `novels` | id, title, synopsis, genre\_id, tags, rating, status, cover, author\_id, visible |
| `chapters` | id, novel\_id, no, title, body, price, state, published\_at |
| `genres` | id, name, sort |
| `banners` | id, novel\_id, title, text, sort, visible |
| `shelves` | id, title, novel\_ids, sort, visible |
| `coin_packages` | id, coins, bonus, price\_idr, label, sort |
| `readers` | id, name, contact, age\_confirmed\_at |
| `unlocks` | reader\_id, chapter\_id, price\_paid, created\_at |
| `coin_ledger` | id, reader\_id, type, coins, amount\_idr, ref, created\_at |
| `comments` | id, novel\_id, reader\_id, body, state |
| `progress` | reader\_id, novel\_id, chapter\_id, position |
| `settings` | key, value |

Membuka bab harus satu transaksi database: cek saldo, catat `unlocks`, catat `coin_ledger`. Pasangan `reader_id` dan `chapter_id` unik, supaya ketukan ganda tidak memotong koin dua kali.

## Kebijakan konten dan hukum

Standar Kisahrasa adalah romansa dewasa tanpa adegan seks eksplisit. Ketegangan, ciuman, dan suasana intim boleh, lalu adegan berpindah sebelum menjadi eksplisit.

**Batas isi cerita**

- Semua tokoh dalam hubungan romantis berusia 18 tahun ke atas, dan usianya disebut di cerita.
- Persetujuan kedua tokoh terlihat jelas.
- Tidak ada tokoh yang dibuat dari orang nyata.

**Hukum yang perlu dijawab pengacara secara tertulis**

- Pasal 407 KUHP baru berlaku sejak 2026, dengan ancaman penjara 6 bulan sampai 10 tahun dan/atau denda Rp200 juta sampai Rp2 miliar ([Hukumonline](https://www.hukumonline.com/klinik/a/langkah-hukum-dan-sanksi-penyebaran-konten-bermuatan-asusila-cl5954/)).
- Pasal itu mengecualikan karya seni dan budaya, tetapi penafsirannya mengikuti standar masyarakat di waktu dan tempat tertentu ([Hukumonline](https://www.hukumonline.com/klinik/a/langkah-hukum-dan-sanksi-penyebaran-konten-bermuatan-asusila-cl5954/)).
- Sumber yang dibaca untuk PRD ini tidak menyebut disclaimer atau label fiksi sebagai pelindung dari pidana. Disclaimer tetap dipasang untuk kejelasan bagi pembaca.

**Google Play**

- Aplikasi katalog buku boleh memuat judul berkonten seksual hanya sebagai bagian kecil katalog, tidak dipromosikan, dan tertutup bagi anak ([kebijakan Google Play](https://support.google.com/googleplay/android-developer/answer/9878810)).
- Karena itu katalog perlu mencampur romansa umum dan romansa 18+, dan banner tidak mengangkat sisi sensual.

## Teknologi dan tahapan

Mulai dari web yang bisa dipasang di HP: Next.js dan Tailwind untuk aplikasi dan dashboard, Supabase untuk database, login, dan aturan akses. Pembayaran memakai gerbang lokal yang mendukung QRIS.

1. **Prototipe.** Semua alur bisa dicoba dengan pembayaran simulasi dan satu novel contoh.
2. **Rilis tertutup.** Akun, QRIS, dan notifikasi aktif. Tiga novel masing-masing minimal 20 bab, diuji minimal 300 pembaca supaya angka pembelian terbaca.
3. **Rilis publik di web.** Dibuka setelah opini hukum tertulis ada dan minimal satu novel tamat.
4. **Aplikasi Android.** Dibangun dengan Expo setelah pembaca web terbukti mau membayar.
5. **Penulis lain.** Pendaftaran penulis, kontrak, dan bagi hasil.

## Ukuran keberhasilan rilis tertutup

| Ukuran | Target awal |
| --- | --- |
| Pembaca bab 1 yang sampai ke bab terkunci pertama | 40% |
| Pembaca di bab terkunci yang membuka bab itu | 15% |
| Pembaca yang mengisi koin dengan uang | 3% |
| Pembaca yang kembali dalam 7 hari | 25% |

Target ini angka awal untuk dibandingkan dengan data nyata, bukan patokan industri.

## Pertanyaan terbuka

- [ ] Nama akhir platform dan domainnya
- [ ] Opini hukum tertulis yang menyebut Pasal 407 KUHP dan contoh naskahnya
- [ ] Gerbang pembayaran mana yang menerima kategori konten dewasa
- [ ] Aturan pembayaran Google Play untuk koin digital saat aplikasi Android dibuat
