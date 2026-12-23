# UI Tokens

Design tokens project ini. Semua warna, typography, spacing, dan nilai component diekstrak dari desain di `context/designs/`. Pakai nilai persis dari sini — jangan hardcode warna atau memakai kelas warna bawaan Tailwind di component.

> **STATUS: FINAL (23 Des 2026).** Nilai dari artboard `Main` (Sistem Desain) di canvas Claude Design — lihat `designs/README.md`. Implementasi ada di `app/globals.css` — file ini dan globals.css harus selalu sama.

---

## Cara Pakai

Project ini memakai **Tailwind CSS v4** + **shadcn/ui**. Penamaan token mengikuti konvensi shadcn agar primitive di `components/ui/` dan component project memakai token yang sama:

1. Nilai mentah di `:root` → `--primary: #7c5cfc;`
2. Dipetakan ke utility lewat `@theme inline` → `--color-primary: var(--primary);`
3. Dipakai sebagai class → `bg-primary`, `text-primary`, `border-primary`

```tsx
// Benar — pakai utility class hasil generate
className="bg-card text-foreground border-border"

// Jangan — hardcode hex
className="bg-[#F6F7FB] text-[#101828]"

// Jangan — kelas warna bawaan Tailwind
className="bg-purple-500 text-gray-600"
```

---

## Daftar Token

| Token (`--color-*` → class) | Nilai | Peran |
| --- | --- | --- |
| `background` | `#fbf7f6` | Latar halaman |
| `foreground` | `#2a1d23` | Teks utama |
| `card` / `card-foreground` | `#ffffff` / `#2a1d23` | Kartu dan panel |
| `popover` / `popover-foreground` | `#ffffff` / `#2a1d23` | Sheet, dialog, menu |
| `surface-secondary` | `#f5edec` | Blok pembeda, empty state, latar halaman login & latar desktop di luar kolom pembaca |
| `primary` | `#7b2d4b` | Brand (ungu manggis) / tombol utama, item aktif |
| `primary-hover` | `#61203a` | Primary saat hover/ditekan |
| `primary-foreground` | `#fff9f8` | Teks di atas primary |
| `primary-soft` | `#f6e3e9` | Pilihan aktif, badge Terbuka |
| `secondary` / `secondary-foreground` | `#ede1e1` / `#47303a` | Tombol pendamping |
| `secondary-hover` | `#e3d4d5` | Secondary saat hover (token baru feature 03) |
| `muted` / `muted-foreground` | `#f2eaea` / `#705e66` | Area nonaktif / metadata, placeholder |
| `text-secondary` | `#57444c` | Sinopsis, keterangan |
| `accent` / `accent-foreground` | `#f4eaeb` / `#2a1d23` | **Konvensi shadcn:** latar hover item menu & tombol outline/ghost, BUKAN warna brand |
| `border` | `#e4d8d8` | Garis pemisah, tepi kartu (dekoratif) |
| `input` | `#917d85` | Tepi input & tombol outline (kontras 3:1+) |
| `ring` | `#a8527a` | Cincin fokus (garis luar 2px, offset 2px) |
| `destructive` / `destructive-soft` | `#b3261e` / `#fbe7e4` | Hapus, galat / latar pesan galat |
| `destructive-hover` | `#8f1c16` | Destructive saat hover (token baru feature 03) |
| `destructive-foreground` | `#ffffff` | Teks di atas destructive (token baru feature 03) |
| `success` / `success-soft` | `#2b6748` / `#e1f0e7` | Berhasil, Gratis, Tamat |
| `warning` / `warning-soft` | `#85500a` / `#faebd2` | Perlu perhatian, Segera terbit |
| `info` / `info-soft` | `#28597f` / `#e2edf5` | Informasi, Berlanjut |

Radius: `--radius: 0.625rem` (10px, tombol & input). Turunan: `rounded-sm` 6px (badge, skeleton), `rounded-xl` 14px (kartu, banner, dialog), `rounded-2xl` 20px (sudut atas sheet). Sampul novel memakai 4px (`rounded-[4px]`).

Bayangan: `--shadow-cover` → `shadow-cover` (sampul di kartu novel; dua lapis dari `foreground` 16% & 10%, setara `rgba(42,29,35,.16/.1)` di desain). Token baru feature 05. `--shadow-cover-hero` → `shadow-cover-hero` (sampul besar detail novel, `0 0 18px` foreground 18%). Token baru feature 07. `--shadow-toast` → `shadow-toast` (toast "Tersimpan" Pengaturan, `0 8px 24px` foreground 24%). Token baru feature 20.

Utility: `scrollbar-none` (didefinisikan dengan `@utility` di globals.css) — baris gulir horizontal rak & banner tanpa scrollbar terlihat. Utility baru feature 05.

Font: `--font-sans` = **Plus Jakarta Sans** (UI, 400/500/600) dan `--font-serif` = **Literata** (naskah, judul novel & bab; 400/500/600 + miring 400, sumbu `opsz`). Keduanya dari `next/font/google` di `app/layout.tsx`. Class: `font-sans` (default), `font-serif`.

### Token ruang baca (ada di globals.css sejak feature 08)

Tiga tema, masing-masing hanya dua warna; kontrol di halaman baca memakai dua warna itu juga. Sheet memakai `popover`, kecuali tema Gelap (ikut gelap).

| Tema (`data-reader-theme`) | `reader-bg` | `reader-fg` | `reader-line` (garis) | `reader-edge` (tepi kontrol) |
| --- | --- | --- | --- | --- |
| Terang (`light`) | `#fffdfc` | `#2b2226` | `#e4d8d8` | `#917d85` |
| Krem (`sepia`) | `#f4e8d3` | `#3a2b20` | `#dccbaf` | `#8c7759` |
| Gelap (`dark`) | `#1b1618` | `#cfc3c1` | `#3d3437` | `#85777a` |

Cara pakai: pasang `data-reader-theme="light|sepia|dark"` pada pembungkus → kelas `bg-reader-bg`, `text-reader-fg`, `border-reader-line`, `ring-reader-edge` mengikuti tema. Sheet: `bg-reader-sheet`, `text-reader-sheet-fg`, `border-reader-sheet-edge`, CTA `bg-reader-cta` / `text-reader-cta-fg` (Terang/Krem = popover + primary; Gelap = `#282123` / `#dcd1cf` / tepi `#8f8184`, CTA terang di atas gelap). Pilihan di sheet (buka bab): terpilih `bg-reader-sheet-selected` (Terang/Krem `primary-soft`, Gelap `#3b3134`), tidak bisa dipilih `bg-reader-sheet-muted` (Terang/Krem `muted`, Gelap `#211b1d`). Warna tetap per tema untuk contoh tombol tema: `bg-reader-{light,sepia,dark}-bg` + `text-reader-{light,sepia,dark}-fg`. Overlay sheet: `bg-foreground/55`.

### Breakpoint dashboard (feature 13)

`--breakpoint-dash: 56.3125rem` (901px) di `@theme` → varian `dash:`. Di bawahnya (≤ 900px) sidebar menjadi drawer, padding isi 20px 16px, tombol ringkas 44px, input 48px/16px; `dash:` = desktop (sidebar 256px, padding 32px 40px, tombol 36px, input 40px/14px). Overlay drawer: `bg-foreground/50`.

---

## Aturan Penambahan Token

1. Token baru hanya ditambahkan jika muncul di desain dan belum bisa diwakili token yang ada
2. Nama token mendeskripsikan **peran**, bukan warna — `destructive`, bukan `red`
3. Setiap token baru dicatat di tabel di atas **dan** ditambahkan di dua tempat pada `app/globals.css` (`:root` + `@theme inline`)
4. Jangan pernah menambah warna langsung di component tanpa lewat token
5. Jangan menambah blok `.dark` global — mode gelap hanya untuk ruang baca (lihat di atas)
