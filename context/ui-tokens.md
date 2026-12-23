# UI Tokens

Design tokens project ini. Semua warna, typography, spacing, dan nilai component diekstrak dari desain di `context/designs/`. Pakai nilai persis dari sini — jangan hardcode warna atau memakai kelas warna bawaan Tailwind di component.

> **STATUS: NILAI TEMPLATE.** `context/designs/` masih kosong. Struktur dan nama token sudah final (feature 01); nilai hex diganti setelah referensi desain masuk. Implementasi ada di `app/globals.css` — file ini dan globals.css harus selalu sama.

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

| Token (`--color-*` → class) | Nilai template | Peran |
| --- | --- | --- |
| `background` | `#f6f7fb` | Latar halaman |
| `foreground` | `#101828` | Teks utama |
| `card` / `card-foreground` | `#ffffff` / `#101828` | Permukaan card, sheet |
| `popover` / `popover-foreground` | `#ffffff` / `#101828` | Dropdown, popover |
| `surface-secondary` | `#f9fafb` | Permukaan sekunder (baris tabel selang-seling, area input) |
| `primary` | `#7c5cfc` | Brand / aksi utama |
| `primary-hover` | `#6a4be0` | Hover aksi utama |
| `primary-foreground` | `#ffffff` | Teks di atas primary |
| `primary-soft` | `#f1edff` | Latar badge / highlight brand |
| `secondary` / `secondary-foreground` | `#f9fafb` / `#101828` | Tombol sekunder |
| `muted` / `muted-foreground` | `#f9fafb` / `#99a1af` | Latar redup / teks muted |
| `text-secondary` | `#4a5565` | Teks sekunder (lebih gelap dari muted) |
| `accent` / `accent-foreground` | `#f1edff` / `#101828` | **Konvensi shadcn:** latar hover item menu, BUKAN warna brand |
| `border` | `#e7eaf3` | Garis |
| `input` | `#e7eaf3` | Border input |
| `ring` | `#7c5cfc` | Fokus |
| `destructive` / `destructive-soft` | `#ef4444` / `#fef2f2` | Bahaya, hapus |
| `success` / `success-soft` | `#10b981` / `#ecfdf5` | Berhasil |
| `warning` / `warning-soft` | `#ff8904` / `#fff7ed` | Peringatan |
| `info` / `info-soft` | `#61a8ff` / `#eff6ff` | Informasi |

Radius: `--radius: 0.625rem`, turunan `rounded-sm` … `rounded-4xl` dihitung dari situ.

Font: `--font-sans` dari `next/font` di `app/layout.tsx` (sementara Geist).

### Token yang menyusul (feature 08)

Tema ruang baca **terang / krem / gelap** butuh token sendiri (latar & teks bacaan), mis. `reader-bg`, `reader-fg` yang nilainya berganti per tema lewat class/atribut di container ruang baca. Ditambahkan saat feature 08 berdasarkan desain.

---

## Aturan Penambahan Token

1. Token baru hanya ditambahkan jika muncul di desain dan belum bisa diwakili token yang ada
2. Nama token mendeskripsikan **peran**, bukan warna — `destructive`, bukan `red`
3. Setiap token baru dicatat di tabel di atas **dan** ditambahkan di dua tempat pada `app/globals.css` (`:root` + `@theme inline`)
4. Jangan pernah menambah warna langsung di component tanpa lewat token
5. Jangan menambah blok `.dark` global — mode gelap hanya untuk ruang baca (lihat di atas)
