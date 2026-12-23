# UI Rules

Aturan ringkas untuk membangun UI project ini. File desain di `context/designs/` adalah source of truth untuk keputusan visual — aturan di sini menutup pola dan batasan terpenting agar UI konsisten tanpa harus menspesifikasikan setiap detail.

Sumber: artboard `Main` (Sistem Desain) di canvas Claude Design — lihat `designs/README.md`. Diisi 23 Des 2026 (feature 03).

---

## Font

Dua keluarga dari `next/font/google` di `app/layout.tsx`:

- **Plus Jakarta Sans** → `--font-sans` (`font-sans`, default seluruh UI). Weight 400, 500, 600
- **Literata** → `--font-serif` (`font-serif`): naskah bab, judul novel, judul bab, nama aplikasi (wordmark). Weight 400, 500, 600, miring 400

---

## Layout

- **Aplikasi pembaca:** desain 390px; di desktop satu kolom ≈480px di tengah dengan `bg-surface-secondary` di kiri-kanan. Margin tepi layar 16px, 12px antar kartu, 32px antar rak
- **Dashboard:** sidebar kiri 256px; isi halaman padding 32px 40px (desktop), 20px 16px (≤900px, sidebar menjadi drawer). Isi kartu 24px
- Jarak memakai kelipatan 4. Target sentuh minimal 44px di aplikasi pembaca

---

## Cards

```
bg-card border border-border rounded-xl (14px) — padding 16px (pembaca) / 24px (dashboard)
```

Warna masuk ke dalam card lewat badge, bar, dan teks — bukan pada permukaan card. Sampul novel 2:3, `rounded-[4px]`, tanpa bingkai kartu.

---

## Hierarki Typography

| Level | Font | Ukuran / baris | Weight | Dipakai untuk |
| --- | --- | --- | --- | --- |
| Display | Literata | 32 / 40 | 600 | Judul banner, gerbang usia |
| Heading 1 | Literata | 26 / 34 | 600 | Judul novel dan judul bab |
| Heading 2 | Jakarta | 20 / 28 | 600 | Nama rak, judul sheet, judul halaman dashboard |
| Heading 3 | Literata | 16 / 22 | 600 | Judul di kartu novel |
| Bacaan | Literata | 18 / 32 | 400 | Naskah bab. Pilihan pembaca 16, 18, 20, 22, 24, jarak baris 1,75 |
| Body | Jakarta | 16 / 24 | 400 | Sinopsis, isi sheet, input |
| Body kecil | Jakarta | 14 / 20 | 400 | Harga, metadata, isi tabel dashboard |
| Label | Jakarta | 12 / 16 | 600 | Badge, navigasi bawah — ukuran terkecil yang boleh dipakai |

Warna teks: `text-foreground` utama, `text-text-secondary` keterangan, `text-muted-foreground` metadata/placeholder.

---

## Buttons

- Pakai `components/ui/button.tsx` (sudah disesuaikan dengan desain). Varian: `default` (primary), `outline`, `secondary`, `ghost`, `destructive`, `link`
- Ukuran: `default` 48px (aplikasi pembaca, form), `sm` 44px (tombol pendamping), `xs` 36px (dashboard desktop); `icon` 44px, `icon-xs` 36px
- **Satu tombol primary per layar atau sheet.** Teks panjang turun ke baris kedua, tidak dipotong
- Harga koin tidak pernah tampil tanpa rupiah, termasuk di dalam tombol
- Memuat: ikon `LoaderCircle` berputar + teks aksi ("Masuk…"), tombol `disabled` + `aria-busy`

---

## Form Inputs

- Pakai `components/ui/input.tsx` + `components/ui/label.tsx`
- Tinggi 48px, `rounded-lg` (10px), `border-input`, `bg-card`, teks 16px (iPhone tidak memperbesar layar). Dashboard desktop boleh versi ringkas 40px / 14px
- Label selalu terlihat di atas kolom (14px, 600), jarak 8px; bantuan di bawah 13px `text-muted-foreground`
- Galat: `aria-invalid` → border `destructive`; pesan dengan ikon `CircleAlert` di `text-destructive`. Galat form keseluruhan: blok `role="alert"` `bg-destructive-soft text-destructive`
- Fokus: garis luar 2px `ring`, offset 2px

---

## Empty States

Setiap section yang bisa kosong wajib punya empty state:

- Teks deskriptif singkat memakai `text-muted-foreground`
- Icon opsional di atas teks
- Tombol CTA jika ada aksi lanjutan yang logis

---

## Loading States

- Skeleton untuk konten yang bentuknya bisa diprediksi (card, table row)
- Spinner hanya untuk aksi tombol
- Jangan tampilkan layar putih kosong saat fetching

---

## Catatan Tailwind v4

Project ini memakai **Tailwind v4**. Token didefinisikan dengan `@theme` di `globals.css` — tidak ada `tailwind.config.ts` untuk token. Tailwind v4 otomatis membuat utility class dari variabel `@theme`:

- `--color-primary` → `bg-primary`, `text-primary`, `border-primary`
- `--color-card` → `bg-card`, dst.
- Nilai warna ada di `:root` (`--primary: #...`), dipetakan ke `--color-*` lewat `@theme inline` — lihat `ui-tokens.md`

---

## Larangan (Do Nots)

- Jangan pakai kelas warna bawaan Tailwind (`bg-purple-500`, `text-gray-600`) — hanya token project
- Jangan definisikan warna di `tailwind.config.ts` — pakai `@theme` di globals.css
- Jangan tambah gradient pada background card (kecuali desain memintanya)
- Jangan pakai lebih dari satu font weight dalam satu elemen UI
- Jangan tampilkan raw error message ke user
- Jangan tumpuk lebih dari 2 level border-radius bersarang
- Jangan pakai `position: fixed` kecuali untuk pola yang memang membutuhkannya (navbar sticky sesuai desain)
