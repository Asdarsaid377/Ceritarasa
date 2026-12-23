# Designs — Referensi Visual

Folder ini adalah **source of truth visual**. Claude Code wajib mengecek folder ini sebelum membuat halaman atau component apapun (lihat `../ui-workflow.md`).

## Sumber utama: canvas Claude Design

**https://claude.ai/artifact/HH17kqGbTkydq8i46r77ec** (canvas "Kisahrasa", dibuat dari `docs/prompt-claude-design.md`, 23 Des 2026)

Claude Code membaca kode artboard langsung dari canvas (tool artifact `read_file` → `project/<Artboard>.dc.html`) — lebih akurat daripada PNG. Nilai token, font, dan ukuran di artboard sudah disalin ke `../ui-tokens.md` dan `../ui-rules.md`; jika artboard dan file itu berbeda, periksa dulu mana yang terbaru dan tanyakan ke user.

Halaman canvas: **Sistem Desain** (`Main`), **Aplikasi Pembaca**, **Rilis Berikutnya**, **Dashboard Pemilik**.

### Peta route → artboard

| Route / bagian | Feature | Artboard (`project/<nama>.dc.html`) |
| --- | --- | --- |
| Sistem desain (warna, tipografi, tombol, input, badge, kartu, sheet) | semua | `Main` |
| Gerbang usia (overlay) | 04 | `GerbangUsia`, `GerbangKeluar` |
| `/` Beranda | 05 | `Beranda`, `BerandaKosong`, `BerandaMemuat`, `BerandaDesktop` |
| `/jelajah` | 06 | `Jelajah`, `JelajahCari`, `JelajahKosong` |
| `/novel/[slug]` | 07 | `DetailNovel`, `DetailLanjut`, `DetailSegera` |
| `/baca/[novelSlug]/[no]` | 08 | `BacaTerang`, `BacaKrem`, `BacaGelap`, `BacaPengaturan`, `BabTerkunci` |
| `/dompet` | 09 | `Dompet`, `DompetDiambil`, `DompetKosong` |
| Sheet buka bab | 10 | `BukaBab`, `BukaBabKurang`, `BabTerbuka` |
| `/rak` | 11 | `Rak`, `RakKosong` |
| Komentar (detail novel) | 12 | `Komentar`, `KomentarMenunggu` |
| `/dashboard/login` | 03 | `DashLogin`, `DashLoginGalat`, `DashLoginHP` |
| `/dashboard` Ringkasan + layout (sidebar, drawer HP) | 13 | `DashRingkasan`, `DashRingkasanMemuat`, `DashRingkasanHP`, `DashDrawerHP` |
| `/dashboard/novel` | 14 | `DashNovel`, `DashNovelForm`, `DashNovelHapus`, `DashNovelTolak`, `DashNovelKosong` |
| `/dashboard/novel/[id]/bab` | 15 | `DashBab`, `DashEditor`, `DashBabKosong` |
| `/dashboard/banner`, `/dashboard/rak` | 16 | `DashBanner`, `DashBannerForm`, `DashBannerKosong`, `DashRakBeranda`, `DashRakForm`, `DashRakKosong` |
| `/dashboard/genre`, `/dashboard/paket-koin` | 17 | `DashGenre`, `DashGenreUbah`, `DashGenreKosong`, `DashPaket`, `DashPaketForm`, `DashPaketKosong` |
| `/dashboard/pembaca`, `/dashboard/transaksi` | 18 | `DashPembaca`, `DashKoreksi`, `DashPembacaKosong`, `DashTransaksi`, `DashTransaksiKosong` |
| `/dashboard/komentar` | 19 | `DashKomentar`, `DashKomentarSemua`, `DashKomentarHapus`, `DashKomentarKosong` |
| `/dashboard/pengaturan` | 20 | `DashPengaturan`, `DashPengaturanSimpan` |
| `/masuk` + ajakan daftar | 22–23 | `Masuk`, `MasukWhatsApp`, `MasukOtp`, `BukaBabDaftar` |
| Pembayaran QRIS | 24 | `BayarQris`, `BayarBerhasil` |
| Notifikasi | 25 | `BerandaLonceng`, `Notifikasi`, `NotifikasiKosong` |

Catatan membaca artboard: tombol/tautan di artboard memakai `<a href="X.dc.html">` sebagai navigasi prototipe — di aplikasi ganti dengan elemen yang benar (submit button, `Link`). Hex yang tidak ada di daftar token (mis. di sampul SVG contoh) bukan token.

## Referensi tambahan (opsional): gambar

Jika ada referensi berupa gambar (screenshot, export), taruh di folder ini:

- Format: PNG atau JPG
- Penamaan: sesuai nama halaman/route — `dashboard.png`, `login.png`; bagian spesifik `dashboard-stats.png`; breakpoint `dashboard-mobile.png`

## Aturan

1. Satu halaman = minimal satu referensi (artboard canvas atau gambar) sebelum halamannya dibangun
2. Jika desain berubah, ubah di canvas — jangan menumpuk versi lama
3. Setelah token warna/font berubah di canvas, salin ke `../ui-tokens.md` dan `app/globals.css`
