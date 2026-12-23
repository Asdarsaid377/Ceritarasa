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
- **Dipakai di:** NovelCard, BannerCarousel (`cover`), NovelListItem (`outline`); detail novel menyusul feature 07
- **Referensi desain:** canvas → `Main`, bagian "Badge" → Usia
- **Pola kelas kunci:** `h-6 rounded-sm px-2 text-xs font-semibold`; `cover` = `bg-foreground text-background ring-1 ring-background/55`; `outline` = `border border-input text-foreground`
- **Catatan:** desain memakai teks `#FFFFFF`; diganti token `background` (#fbf7f6) agar tidak ada hex di component

### StatusBadge
- **Path:** components/reader/StatusBadge.tsx
- **Dipakai di:** NovelCard, NovelListItem
- **Referensi desain:** canvas → `Main`, bagian "Badge" → Status; `Beranda` (kartu)
- **Pola kelas kunci:** `h-6 rounded-sm px-2 text-xs font-semibold`; ongoing "Berlanjut" `bg-info-soft text-info`, completed "Tamat" `bg-success-soft text-success`, coming_soon "Segera terbit" `bg-warning-soft text-warning`
- **Catatan:** label dari enum `novels.status`; pakai juga di Jelajah/Detail

### NovelCover
- **Path:** components/reader/NovelCover.tsx
- **Dipakai di:** NovelCard, BannerCarousel, NovelListItem
- **Referensi desain:** canvas → `Beranda` (sampul kartu & banner)
- **Pola kelas kunci:** `relative block aspect-2/3 w-full overflow-hidden rounded-[4px] bg-primary-soft`; pengganti tanpa sampul = judul `font-serif font-semibold text-primary line-clamp-4` (`card` 140px p-3 text-lg, `banner` 104px p-2.5 text-sm, `thumb` 76px p-2 text-xs)
- **Catatan:** `coverPath` → `next/image` `/api/files/<path>` (`unoptimized`, route-nya feature 14). Judul pengganti `aria-hidden` — nama aksesibel dari judul kartu

### NovelCard
- **Path:** components/reader/NovelCard.tsx
- **Dipakai di:** ShelfRow (nanti Jelajah, Rak)
- **Referensi desain:** canvas → `Beranda` (rak)
- **Pola kelas kunci:** Link `flex w-35 flex-none flex-col`; sampul `shadow-cover` + AgeBadge `absolute right-2 bottom-2`; judul `mb-2 line-clamp-2 font-serif text-base leading-5.5 font-semibold`; status `mt-auto`
- **Catatan:** menerima `NovelCardData` (tanpa sinopsis). Link ke `/novel/<slug>`

### ShelfRow
- **Path:** components/reader/ShelfRow.tsx
- **Dipakai di:** HomeContent
- **Referensi desain:** canvas → `Beranda`
- **Pola kelas kunci:** section `flex flex-col gap-3.5`, h2 `px-4 text-xl leading-7 font-semibold`; ul `scrollbar-none flex snap-x snap-proximity scroll-pl-4 gap-3 overflow-x-auto px-4 pt-0.5 pb-4.5 -mb-4.5`, li `snap-start`
- **Catatan:** `pb-4.5 -mb-4.5` memberi ruang bayangan sampul tanpa menambah jarak antar-rak

### BannerCarousel
- **Path:** components/reader/BannerCarousel.tsx
- **Dipakai di:** HomeContent
- **Referensi desain:** canvas → `Beranda` (section "Banner")
- **Pola kelas kunci:** ul `scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto px-4`; li `snap-center w-[calc(100%-44px)]` (satu banner: `w-full`, tanpa titik); kartu `min-h-51 rounded-xl px-5 pt-5`, warna bergantian `bg-primary`/`bg-secondary` + pita bawah `h-2 bg-primary-hover`/`bg-secondary-hover`; judul `font-serif text-[22px] leading-[29px]`; sampul `w-26 self-end mb-2`; titik `h-1.5`, aktif `w-5 bg-primary`, lain `w-1.5 bg-input`, `role="img"` "Banner X dari N"
- **Catatan:** client (posisi titik dari scroll). Pita bawah desain `#4A162B`/`#CDB9BC` → didekati dengan token hover agar tanpa hex

### ReloadButton
- **Path:** components/reader/ReloadButton.tsx
- **Dipakai di:** HomeContent, ExploreContent (galat)
- **Referensi desain:** canvas → `BerandaKosong`
- **Pola kelas kunci:** `Button variant="outline"`
- **Catatan:** client, `router.refresh()` (muat ulang data server tanpa reload penuh)

### HomeContent
- **Path:** components/reader/HomeContent.tsx
- **Dipakai di:** app/(reader)/page.tsx (dalam Suspense)
- **Referensi desain:** canvas → `Beranda`, `BerandaKosong`
- **Pola kelas kunci:** pesan kosong/galat `flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center`, ikon lucide Library `size-11 text-primary` strokeWidth 1.5
- **Catatan:** tanpa rak tampil → "Raknya masih kosong" (banner tidak ditampilkan sendirian). Galat DB → "Beranda gagal dimuat" dengan pola sama (tidak ada artboard khusus)

### HomeSkeleton
- **Path:** components/reader/HomeSkeleton.tsx
- **Dipakai di:** app/(reader)/page.tsx (fallback Suspense)
- **Referensi desain:** canvas → `BerandaMemuat`
- **Pola kelas kunci:** tulang `animate-pulse rounded-sm bg-secondary motion-reduce:animate-none`; banner `h-54 rounded-xl w-[calc(100%-44px)]`; rak judul `h-5 w-40`, kartu `w-35` (sampul 2:3, 2 baris `h-4`, badge `h-6 w-19`)

### NovelListItem
- **Path:** components/reader/NovelListItem.tsx
- **Dipakai di:** ExploreContent (nanti Rak Saya bila desainnya sama)
- **Referensi desain:** canvas → `Jelajah`, `JelajahCari`
- **Pola kelas kunci:** Link `flex gap-3.5 rounded-xl border border-border bg-card p-3`; sampul `NovelCover size="thumb"` `h-28.5 w-19`; isi `flex flex-col gap-0.75`; judul `font-serif text-base leading-5.5 font-semibold`; genre `text-sm text-text-secondary`; tag `flex flex-wrap gap-x-1.25 text-[13px] leading-5`, tag cocok `font-bold text-primary`; badge `mt-auto pt-1.5 gap-1.5` (AgeBadge outline + StatusBadge)
- **Catatan:** `keyword` = kata kunci aktif; pencocokan tag sama dengan server (memuat, tanpa beda huruf)

### ExploreSearch
- **Path:** components/reader/ExploreSearch.tsx
- **Dipakai di:** app/(reader)/jelajah/layout.tsx (dalam Suspense)
- **Referensi desain:** canvas → `Jelajah`, `JelajahCari`
- **Pola kelas kunci:** form `role="search" relative px-4`; ikon `absolute top-3.5 left-7.5 size-5 text-text-secondary`; input `peer h-12 rounded-lg border-input bg-card pr-12 pl-11 text-base`; tombol hapus `absolute top-0.5 right-4.5 size-11 peer-placeholder-shown:hidden`
- **Catatan:** client. Input tidak dikontrol; `router.replace` ke `?q=` setelah jeda 300ms (genre dipertahankan); nilai disamakan dengan URL hanya saat input tidak difokus. Tinggal di layout agar tidak di-remount saat search params berubah. Tanpa JS tetap jalan sebagai form GET

### ExploreContent
- **Path:** components/reader/ExploreContent.tsx
- **Dipakai di:** app/(reader)/jelajah/page.tsx (dalam Suspense)
- **Referensi desain:** canvas → `Jelajah`, `JelajahCari`, `JelajahKosong`
- **Pola kelas kunci:** chip genre = Link dalam `nav aria-label="Genre"` (`scrollbar-none flex gap-2 overflow-x-auto px-4 py-3`), chip `min-h-11 rounded-full border px-4 text-sm font-semibold`, aktif `border-primary bg-primary text-primary-foreground` + `aria-current`, lain `border-input bg-card hover:bg-accent`; jumlah `p role="status" text-sm text-text-secondary`; daftar `ul flex flex-col gap-3 px-4`; pesan kosong ikon Search `size-10 text-primary`, aksi = Link bergaya `buttonVariants({variant:"outline"})` lewat `cn()` + `hover:bg-accent`
- **Catatan:** dua empty state — kata kunci tanpa hasil ("Hapus pencarian", genre tetap) dan genre kosong ("Lihat semua genre")

### ExploreSkeleton
- **Path:** components/reader/ExploreSkeleton.tsx
- **Dipakai di:** app/(reader)/jelajah/page.tsx (fallback Suspense)
- **Referensi desain:** tidak ada artboard khusus — pola kerangka canvas → `BerandaMemuat` dengan ukuran chip & kartu daftar Jelajah
- **Pola kelas kunci:** tulang `animate-pulse rounded-sm bg-secondary motion-reduce:animate-none`; chip `h-11 rounded-full`; kartu `rounded-xl border border-border bg-card p-3` dengan sampul `h-28.5 w-19`
