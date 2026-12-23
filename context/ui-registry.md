# UI Registry

Dokumen hidup. Di-update setiap kali sebuah component selesai dibuat. **Baca file ini sebelum membangun component baru** — cocokkan dengan pola yang sudah ada sebelum menciptakan pola baru.

---

## Cara Pakai

Sebelum membangun component apapun:

1. Cek apakah component serupa sudah ada di daftar bawah
2. Jika ada — pakai component yang sama atau extend props-nya. Cocokkan kelasnya persis
3. Jika belum ada — build mengikuti `ui-workflow.md`, `ui-rules.md`, dan `ui-tokens.md`, lalu tambahkan ke sini

Setelah membangun component apapun — update file ini dengan format entry di bawah.

---

## Format Entry

```markdown
### NamaComponent
- **Path:** components/<folder>/NamaComponent.tsx
- **Dipakai di:** /route yang memakai
- **Referensi desain:** context/designs/<file>.png (atau "tanpa referensi — keputusan tercatat di progress-tracker")
- **Pola kelas kunci:** bg-card border border-border rounded-2xl p-6
- **Catatan:** varian, props penting, batasan
```

---

## Components

### Button (shadcn/ui, dimodifikasi)
- **Path:** components/ui/button.tsx
- **Dipakai di:** /dashboard/login
- **Referensi desain:** canvas → `Main` bagian "Tombol"
- **Pola kelas kunci:** `rounded-lg font-semibold`; default `bg-primary text-primary-foreground enabled:hover:bg-primary-hover`; outline `border-input bg-card enabled:hover:bg-accent`; fokus `focus-visible:outline-2 outline-solid outline-offset-2 outline-ring`
- **Catatan:** dimodifikasi di feature 03 mengikuti sistem desain. Ukuran: `default` 48px, `sm` 44px, `xs` 36px, `icon` 44px, `icon-xs` 36px (ukuran bawaan shadcn `lg`, `icon-sm`, `icon-lg` dihapus). Hover memakai `enabled:` agar tombol disabled tidak berubah. Dasar `@base-ui/react/button`

### Input (shadcn/ui, dimodifikasi)
- **Path:** components/ui/input.tsx
- **Dipakai di:** /dashboard/login
- **Referensi desain:** canvas → `Main` bagian "Input"
- **Pola kelas kunci:** `h-12 rounded-lg border border-input bg-card px-3.5 text-base`; galat `aria-invalid:border-destructive`; nonaktif `bg-muted border-border text-muted-foreground`
- **Catatan:** teks selalu 16px (tidak `md:text-sm` seperti bawaan). Versi ringkas dashboard (40px/14px) ditambahkan saat dibutuhkan feature 13+

### Label (shadcn/ui, dimodifikasi)
- **Path:** components/ui/label.tsx
- **Dipakai di:** /dashboard/login
- **Referensi desain:** canvas → `Main` bagian "Input"
- **Pola kelas kunci:** `text-sm leading-5 font-semibold`
- **Catatan:** hanya weight & line-height yang diubah dari bawaan

### LoginForm
- **Path:** components/dashboard/LoginForm.tsx
- **Dipakai di:** /dashboard/login
- **Referensi desain:** canvas → `DashLogin`, `DashLoginGalat`, `DashLoginHP`
- **Pola kelas kunci:** form `flex flex-col gap-5`; field `flex flex-col gap-2`; alert galat `rounded-lg bg-destructive-soft px-3.5 py-3 text-sm font-semibold text-destructive`
- **Catatan:** client component, login lewat `authClient.signIn.email` (rate limit Better Auth berlaku). Pesan: 401 → "Email atau kata sandi salah" (kedua kolom `aria-invalid`), 429 → tunggu sebentar, lainnya → coba lagi. Wadah halaman (wordmark dari settings + kartu `rounded-xl px-6 py-7`) ada di `app/dashboard/login/page.tsx`

### ReaderShell
- **Path:** components/reader/ReaderShell.tsx
- **Dipakai di:** app/(reader)/layout.tsx (semua route pembaca)
- **Referensi desain:** canvas → `Beranda`, `BerandaDesktop`, `GerbangUsia`
- **Pola kelas kunci:** wadah layout `bg-surface-secondary` → kolom `mx-auto max-w-120 bg-background ring-1 ring-border`
- **Catatan:** server component di dalam `<Suspense>`. Memutuskan gerbang usia ATAU header + children + nav; selama usia belum dikonfirmasi `children` tidak dirender. Settings gagal dimuat → layar "Aplikasi belum bisa dibuka" (gagal tertutup). Ruang baca (feature 08) perlu varian tanpa header/nav

### AgeGate
- **Path:** components/reader/AgeGate.tsx
- **Dipakai di:** ReaderShell
- **Referensi desain:** canvas → `GerbangUsia`, `GerbangKeluar`
- **Pola kelas kunci:** area atas `bg-primary text-primary-foreground px-7 pt-12 pb-10`, nama aplikasi `font-serif text-[52px] leading-[58px] font-medium`; sheet `rounded-t-2xl bg-popover px-6 pt-8 pb-7 gap-6`
- **Catatan:** client. Props `appName`, `tagline`, `gateText` (dari settings, `whitespace-pre-line`), `hasSession`. Konfirmasi: `authClient.signIn.anonymous()` (hanya bila belum ada sesi) → `confirmAgeAction()`. "Keluar" = state lokal, tanpa sesi

### ReaderHeader
- **Path:** components/reader/ReaderHeader.tsx
- **Dipakai di:** ReaderShell
- **Referensi desain:** canvas → `Beranda` (header)
- **Pola kelas kunci:** `sticky top-0 min-h-15 bg-background py-2 pr-3 pl-4`; nama `font-serif text-[22px] font-semibold text-primary truncate`; pil saldo `min-h-11 rounded-full bg-surface-secondary pr-3.5 pl-2.5 text-sm font-semibold`
- **Catatan:** `balanceLabel` null → pil menampilkan "Dompet". Lonceng notifikasi menyusul (feature 25, artboard `BerandaLonceng`)

### BottomNav
- **Path:** components/reader/BottomNav.tsx
- **Dipakai di:** ReaderShell
- **Referensi desain:** canvas → `Beranda` (nav bawah)
- **Pola kelas kunci:** `sticky bottom-0 border-t border-border bg-card`; item `min-h-16 text-xs font-semibold`, aktif `text-primary` + kapsul ikon `h-7 w-14 rounded-full bg-primary-soft`, tidak aktif `text-text-secondary`
- **Catatan:** client (`usePathname`). Ikon lucide House, Search, Library, Wallet (strokeWidth 1.8, 22px). Padding bawah memakai `env(safe-area-inset-bottom)`

### CoinIcon
- **Path:** components/reader/CoinIcon.tsx
- **Dipakai di:** ReaderHeader
- **Referensi desain:** canvas → `Beranda` (pil saldo)
- **Pola kelas kunci:** svg stroke `currentColor`, ukuran lewat `className`
- **Catatan:** dipakai juga nanti di Dompet & sheet buka bab

### AgeBadge
- **Path:** components/reader/AgeBadge.tsx
- **Dipakai di:** belum dipakai (kartu novel feature 05, detail feature 07)
- **Referensi desain:** canvas → `Main`, bagian "Badge" → Usia
- **Pola kelas kunci:** `h-6 rounded-sm px-2 text-xs font-semibold`; `cover` = `bg-foreground text-background ring-1 ring-background/55`; `outline` = `border border-input text-foreground`
- **Catatan:** desain memakai teks `#FFFFFF`; diganti token `background` (#fbf7f6) agar tidak ada hex di component

