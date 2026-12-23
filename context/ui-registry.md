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

### Switch (base-ui, gaya shadcn)
- **Path:** components/ui/switch.tsx
- **Dipakai di:** NovelManager (kolom Tampil), NovelForm (Tampil di aplikasi)
- **Referensi desain:** canvas → `DashNovel` / `DashNovelForm` (switch 44×24)
- **Pola kelas kunci:** root `h-6 w-11 rounded-full bg-input p-0.5 data-checked:bg-primary` + fokus `outline-ring`; kenop `size-5 rounded-full bg-primary-foreground data-checked:translate-x-5`
- **Catatan:** dibuat manual (bukan CLI shadcn) di atas `@base-ui/react/switch`; nama aksesibel wajib lewat `aria-label`/`aria-labelledby`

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
- **Referensi desain:** canvas → `Beranda` (header); `DetailNovel` (varian detail)
- **Pola kelas kunci:** `sticky top-0 min-h-15 py-2 pr-3`; biasa `bg-background pl-4` + nama `font-serif text-[22px] font-semibold text-primary truncate`, pil saldo `bg-surface-secondary`; detail (`/novel/*`) `bg-surface-secondary pl-1` + BackButton, pil saldo `bg-card`; pil `min-h-11 rounded-full pr-3.5 pl-2.5 text-sm font-semibold`
- **Catatan:** client sejak feature 07 (`usePathname` memilih varian). Tidak dirender di `/baca/*` (ruang baca punya header sendiri). `balanceLabel` null → pil menampilkan "Dompet". Di `/dompet`: pita `bg-info-soft text-info text-[13px] font-semibold` "Mode prototipe: pembayaran simulasi" di atas header, pil diganti `span h-11` (artboard `Dompet`). Lonceng notifikasi menyusul (feature 25, artboard `BerandaLonceng`)

### BottomNav
- **Path:** components/reader/BottomNav.tsx
- **Dipakai di:** ReaderShell
- **Referensi desain:** canvas → `Beranda` (nav bawah)
- **Pola kelas kunci:** `sticky bottom-0 border-t border-border bg-card`; item `min-h-16 text-xs font-semibold`, aktif `text-primary` + kapsul ikon `h-7 w-14 rounded-full bg-primary-soft`, tidak aktif `text-text-secondary`
- **Catatan:** client (`usePathname`). Tidak dirender di `/baca/*`. Ikon lucide House, Search, Library, Wallet (strokeWidth 1.8, 22px). Padding bawah memakai `env(safe-area-inset-bottom)`

### CoinIcon
- **Path:** components/reader/CoinIcon.tsx
- **Dipakai di:** ReaderHeader
- **Referensi desain:** canvas → `Beranda` (pil saldo)
- **Pola kelas kunci:** svg stroke `currentColor`, ukuran lewat `className`
- **Catatan:** dipakai juga nanti di Dompet & sheet buka bab

### AgeBadge
- **Path:** components/reader/AgeBadge.tsx
- **Dipakai di:** NovelCard, BannerCarousel (`cover`), NovelListItem, NovelDetailContent (`outline`)
- **Referensi desain:** canvas → `Main`, bagian "Badge" → Usia
- **Pola kelas kunci:** `h-6 rounded-sm px-2 text-xs font-semibold`; `cover` = `bg-foreground text-background ring-1 ring-background/55`; `outline` = `border border-input text-foreground`
- **Catatan:** desain memakai teks `#FFFFFF`; diganti token `background` (#fbf7f6) agar tidak ada hex di component

### StatusBadge
- **Path:** components/reader/StatusBadge.tsx
- **Dipakai di:** NovelCard, NovelListItem, NovelDetailContent
- **Referensi desain:** canvas → `Main`, bagian "Badge" → Status; `Beranda` (kartu)
- **Pola kelas kunci:** `h-6 rounded-sm px-2 text-xs font-semibold`; ongoing "Berlanjut" `bg-info-soft text-info`, completed "Tamat" `bg-success-soft text-success`, coming_soon "Segera terbit" `bg-warning-soft text-warning`
- **Catatan:** label dari enum `novels.status`; pakai juga di Jelajah/Detail

### NovelCover
- **Path:** components/reader/NovelCover.tsx
- **Dipakai di:** NovelCard, BannerCarousel, NovelListItem, NovelDetailContent, LibraryItem, NovelManager, NovelForm
- **Referensi desain:** canvas → `Beranda` (sampul kartu & banner)
- **Pola kelas kunci:** `relative block aspect-2/3 w-full overflow-hidden rounded-[4px] bg-primary-soft`; pengganti tanpa sampul = judul `font-serif font-semibold text-primary line-clamp-4` (`card` 140px p-3 text-lg, `banner` 104px p-2.5 text-sm, `thumb` 76px p-2 text-xs, `hero` 172px p-4 text-xl, `mini` 36px tanpa judul — tabel dashboard)
- **Catatan:** `coverPath` → `next/image` `/api/files/<path>` (`unoptimized`, route `app/api/files/[...path]`). Judul pengganti `aria-hidden` — nama aksesibel dari judul kartu. Prop `label` (detail) → `role="img"` + `aria-label` / `alt`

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
- **Dipakai di:** HomeContent; `bannerCardClass` + `BannerCardContent` juga di pratinjau BannerManager
- **Referensi desain:** canvas → `Beranda` (section "Banner")
- **Pola kelas kunci:** ul `scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto px-4`; li `snap-center w-[calc(100%-44px)]` (satu banner: `w-full`, tanpa titik); kartu `min-h-51 rounded-xl px-5 pt-5`, warna bergantian `bg-primary`/`bg-secondary` + pita bawah `h-2 bg-primary-hover`/`bg-secondary-hover`; judul `font-serif text-[22px] leading-[29px]`; sampul `w-26 self-end mb-2`; titik `h-1.5`, aktif `w-5 bg-primary`, lain `w-1.5 bg-input`, `role="img"` "Banner X dari N"
- **Catatan:** client (posisi titik dari scroll). Pita bawah desain `#4A162B`/`#CDB9BC` → didekati dengan token hover agar tanpa hex

### ReloadButton
- **Path:** components/reader/ReloadButton.tsx
- **Dipakai di:** HomeContent, ExploreContent, NovelDetailContent (galat)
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

### BackButton
- **Path:** components/reader/BackButton.tsx
- **Dipakai di:** ReaderHeader (varian detail)
- **Referensi desain:** canvas → `DetailNovel` (header)
- **Pola kelas kunci:** Link `flex size-11 items-center justify-center rounded-lg`, ikon lucide ArrowLeft `size-5.5` strokeWidth 1.8
- **Catatan:** client. Entri history sebelumnya di aplikasi (Navigation API) → `router.back()`; selain itu Link ke `/`

### SynopsisText
- **Path:** components/reader/SynopsisText.tsx
- **Dipakai di:** NovelDetailContent
- **Referensi desain:** canvas → `DetailNovel` (Sinopsis)
- **Pola kelas kunci:** `p` `line-clamp-4 whitespace-pre-line`; tombol `Button variant="ghost" size="sm" -mb-2 -ml-3 self-start px-3`, `aria-expanded` + `aria-controls`
- **Catatan:** client. Tombol hanya muncul bila teks terpotong (diukur ulang dengan ResizeObserver)

### SaveButton
- **Path:** components/reader/SaveButton.tsx
- **Dipakai di:** NovelDetailContent
- **Referensi desain:** canvas → `DetailNovel` (compact, outline), `DetailSegera` (primary, lebar penuh)
- **Pola kelas kunci:** `Button` outline `flex-none px-4` / default `w-full`; ikon lucide Bookmark `size-5`, terisi saat tersimpan; `aria-pressed`, `aria-busy`; galat `p role="alert" basis-full text-sm text-destructive`
- **Catatan:** client. `setNovelSavedAction` (actions/library.ts); tanpa sesi (gerbang mati) → `signIn.anonymous()` dulu

### CostSummary
- **Path:** components/reader/CostSummary.tsx
- **Dipakai di:** NovelDetailContent
- **Referensi desain:** canvas → `DetailNovel`, `DetailLanjut` (section "Biaya sisa cerita")
- **Pola kelas kunci:** `section aria-label="Biaya sisa cerita"` `flex flex-col gap-3.5 rounded-xl border border-border bg-card p-4`; baris bundel `border-t border-border pt-3.5`, badge `bg-success-soft text-success` "Hemat N%"; rupiah `text-sm text-text-secondary`
- **Catatan:** client sejak feature 10. Angka dari `lib/pricing.ts` (`bundleOffer`). Tidak tampil bila 0 bab terkunci; bundel hanya bila ≥2 bab dan diskon > 0; rupiah hanya bila ada paket aktif. Tombol `Button variant=secondary w-full` "Buka N bab sekaligus" membuka `UnlockSheet` (tema terang, satu pilihan bundel, judul "N bab terkunci" — turunan artboard `BukaBab`, tidak ada artboard khusus). Setelah berhasil: kabar `role=status rounded-lg bg-success-soft text-success` + Check di tempat ringkasan

### ChapterList
- **Path:** components/reader/ChapterList.tsx
- **Dipakai di:** NovelDetailContent
- **Referensi desain:** canvas → `DetailNovel`, `DetailLanjut` (Daftar bab)
- **Pola kelas kunci:** `ol border-b border-border`, `li border-t`; Link `flex min-h-17 items-center gap-3 py-3`; nomor `w-5 font-serif text-lg font-semibold text-muted-foreground`; judul `leading-5.5 font-medium`; keterangan `text-sm text-text-secondary` ("Terakhir dibaca" `font-semibold text-primary`); badge `h-6 gap-1 rounded-sm px-2 text-xs font-semibold` + ikon `size-3.5`: Gratis `bg-success-soft text-success` (BookOpen), Terbuka `bg-primary-soft text-primary` (Check), Terkunci `bg-muted text-text-secondary` (Lock)
- **Catatan:** Link ke `/baca/<slug>/<no>` (route feature 08)

### NovelDetailContent
- **Path:** components/reader/NovelDetailContent.tsx
- **Dipakai di:** app/(reader)/novel/[slug]/page.tsx (dalam Suspense)
- **Referensi desain:** canvas → `DetailNovel`, `DetailLanjut`, `DetailSegera`
- **Pola kelas kunci:** hero `flex justify-center border-b-8 border-secondary bg-surface-secondary px-4 pt-2`, sampul `w-43 rounded-b-none shadow-cover-hero`; main `flex flex-col gap-8 px-4 pt-6 pb-8`; h1 `font-serif text-[26px] leading-[34px] font-semibold text-balance`; meta `text-sm text-text-secondary`; tombol Baca = Link `cn(buttonVariants(), "flex-1 hover:bg-primary-hover")`; tag `li h-7 rounded-sm bg-muted px-2 text-[13px] font-medium text-text-secondary`; tanpa bab `rounded-xl bg-surface-secondary px-6 py-7` + ikon BookOpen `size-8 text-primary`
- **Catatan:** novel tidak ada/tersembunyi → `notFound()`. Section komentar (feature 12): h2 "Komentar (N)", `CommentList variant=preview` (2 terbaru), Link outline `w-full` "Tulis komentar" → `/novel/<slug>/komentar`

### NovelDetailSkeleton
- **Path:** components/reader/NovelDetailSkeleton.tsx
- **Dipakai di:** app/(reader)/novel/[slug]/page.tsx (fallback Suspense)
- **Referensi desain:** tidak ada artboard khusus — pola kerangka canvas → `BerandaMemuat` dengan tata letak `DetailNovel`
- **Pola kelas kunci:** tulang `animate-pulse rounded-sm bg-secondary motion-reduce:animate-none`; hero sama dengan detail

### ReadingRoom
- **Path:** components/reader/ReadingRoom.tsx
- **Dipakai di:** ReadingContent
- **Referensi desain:** canvas → `BacaTerang`, `BacaKrem`, `BacaGelap`
- **Pola kelas kunci:** root `relative flex flex-1 flex-col bg-reader-bg text-reader-fg` + `data-reader-theme` + kelas ukuran `[--reader-font-size:Npx]`; latar `fixed inset-0 bg-reader-bg` (menutup luar kolom di desktop); header `sticky top-0 z-10`, bilah progres `role="progressbar" h-0.75 bg-reader-line` isi `bg-reader-fg`; baris `min-h-15 border-b border-reader-line p-1`, judul `text-[15px] font-semibold truncate`, subjudul `text-[13px] leading-4.5 opacity-80`; tombol "Aa" `min-h-11 w-12 font-serif text-xl`
- **Catatan:** client. Isi bab = children dari server. Teks bab dicari lewat ref (`[data-chapter-text]` di dalam root) karena halaman lama tetap di DOM. Posisi dipulihkan setelah `document.fonts.ready`; progress disimpan 1 detik setelah berhenti menggulir; event `chapter_view`/`unlock_prompt` sekali per bab, `chapter_finish` di ≥97%. Preferensi → cookie `kr_reading`

### ReadingSettingsSheet
- **Path:** components/reader/ReadingSettingsSheet.tsx
- **Dipakai di:** ReadingRoom
- **Referensi desain:** canvas → `BacaPengaturan` (+ state sheet di Baca*)
- **Pola kelas kunci:** base-ui Dialog; backdrop `bg-foreground/55`; popup `fixed inset-x-0 bottom-0 mx-auto max-w-120 rounded-t-2xl bg-reader-sheet px-5 pt-2.5 gap-4.5 text-reader-sheet-fg` + `data-reader-theme`; pegangan `h-1 w-9 rounded-full bg-reader-sheet-edge`; pratinjau `min-h-29 rounded-lg bg-reader-bg px-4.5 py-4 ring-1 ring-reader-line ring-inset`; ukuran `grid-cols-[1fr_48px_1fr] gap-3` tombol outline `border-reader-sheet-edge font-serif`; tema `grid-cols-3 gap-3`, tombol `min-h-14 rounded-lg border-input` warna tetap per tema, terpilih `ring-2 ring-reader-cta ring-offset-2 ring-offset-reader-sheet`, `aria-pressed`
- **Catatan:** client. Ekspor `FONT_SIZE_CLASS` (16–24px). Kalimat pratinjau = kalimat pertama bab yang dibuka (bukan teks tetap)

### ReadingContent
- **Path:** components/reader/ReadingContent.tsx
- **Dipakai di:** app/(reader)/baca/[novelSlug]/[no]/page.tsx (dalam Suspense)
- **Referensi desain:** canvas → `BacaTerang` (terbaca), `BabTerkunci` (terkunci)
- **Pola kelas kunci:** main `relative px-5.5 pt-7 pb-9`; article `data-chapter-text flex flex-col gap-[1em] font-serif text-(length:--reader-font-size) leading-[1.75]`, label bab `font-sans text-sm font-medium opacity-80`, h1 `font-serif text-[26px] leading-[34px]`; cuplikan `[mask-image:linear-gradient(to_bottom,black_25%,transparent_98%)]`; panel terkunci `rounded-xl p-5 ring-1 ring-reader-edge ring-inset`; disclaimer `border-t border-reader-line pt-5 text-[13px] opacity-80`; tombol bab = Link `cn(buttonVariants(...))` dengan `border-reader-edge text-reader-fg` / `bg-reader-fg text-reader-bg`
- **Catatan:** isi hanya dari `getChapterForReader`. Panel terkunci memuat `ChapterUnlock` (saldo, penawaran bundel dari `getLockedSummary`, status bonus harian); bab terbaca diawali `UnlockNoticeBanner`. Nomor bab di URL harus bilangan bulat kanonik (`01`, `abc` → not found)

### ReadingSkeleton
- **Path:** components/reader/ReadingSkeleton.tsx
- **Dipakai di:** app/(reader)/baca/[novelSlug]/[no]/page.tsx (fallback Suspense)
- **Referensi desain:** tidak ada artboard khusus — pola kerangka `BerandaMemuat` dengan tata letak `BacaTerang`
- **Pola kelas kunci:** tulang `animate-pulse rounded-sm bg-secondary motion-reduce:animate-none`

### WalletPanel
- **Path:** components/reader/WalletPanel.tsx
- **Dipakai di:** WalletContent
- **Referensi desain:** canvas → `Dompet`, `DompetDiambil`
- **Pola kelas kunci:** kartu saldo `rounded-xl border-b-8 border-primary-hover bg-primary px-5 pt-6 pb-5 gap-5 text-primary-foreground`, saldo `font-serif text-5xl leading-[58px] font-medium` (`aria-live`); tombol bonus `w-full bg-primary-foreground text-primary` + ikon Gift; sudah diambil `min-h-12 rounded-lg border border-primary-foreground/45` + Check; status `role=status rounded-lg bg-success-soft text-success px-3.5 py-3 text-sm font-semibold` (gagal: `role=alert bg-destructive-soft text-destructive`); paket = `button min-h-19 rounded-xl border bg-card px-4 py-3.5`, label `h-6 rounded-sm px-2 text-xs font-semibold` (hemat `bg-success-soft text-success`, lain `bg-primary-soft text-primary`), teks bonus `text-sm font-semibold text-success`, info `text-[13px] text-text-secondary`, harga `font-semibold tabular-nums`
- **Catatan:** client. Tanpa sesi → `signIn.anonymous()` dulu. Label "hemat" = paket dengan rupiah/koin termurah (dihitung, bukan teks tetap). `router.refresh()` setelah berhasil

### WalletHistory
- **Path:** components/reader/WalletHistory.tsx
- **Dipakai di:** WalletContent
- **Referensi desain:** canvas → `Dompet` (riwayat), `DompetKosong`
- **Pola kelas kunci:** h2 `text-xl font-semibold pb-2`; `li flex justify-between gap-4 border-t py-3.5`, judul `font-medium`, sub `text-sm text-text-secondary`, jumlah `font-semibold tabular-nums` (`text-success` bila +, `text-foreground` bila −, minus `−`); kosong `rounded-xl bg-surface-secondary px-6 py-7` + ikon Wallet `size-8 text-primary`
- **Catatan:** judul per jenis ledger (Bonus harian, Isi koin, Bonus paket, Buka bab N, Buka N bab, Koreksi saldo + "Alasan: …"). Bundel memakai `note` "<n> bab · <judul novel>" (ditulis feature 10)

### WalletContent
- **Path:** components/reader/WalletContent.tsx
- **Dipakai di:** app/(reader)/dompet/page.tsx (dalam Suspense)
- **Referensi desain:** canvas → `Dompet`
- **Catatan:** server; `getWallet(readerId)` + `getAppSettings()` (jumlah bonus harian)

### UnlockSheet
- **Path:** components/reader/UnlockSheet.tsx
- **Dipakai di:** ChapterUnlock (ruang baca), CostSummary (Detail)
- **Referensi desain:** canvas → `BukaBab`, `BukaBabKurang`, `BabTerbuka`
- **Pola kelas kunci:** base-ui Dialog dengan `SHEET_BACKDROP_CLASS`/`SHEET_POPUP_CLASS`/`SHEET_HANDLE_CLASS` + `data-reader-theme`; nama novel `text-sm opacity-80`, judul `Dialog.Title font-serif text-xl font-semibold`; pilihan `label flex gap-3 rounded-lg p-3.5` — terpilih `bg-reader-sheet-selected ring-2 ring-reader-cta ring-inset`, biasa `ring-1 ring-reader-sheet-edge ring-inset`, tak terjangkau `bg-reader-sheet-muted cursor-not-allowed`; radio asli `size-5 accent-reader-cta`; badge `h-6 rounded-sm px-2 text-xs font-semibold` (Hemat `bg-success-soft text-success`, Kurang `bg-warning-soft text-warning`); harga bundel `<s>` harga penuh; `dl grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-sm`; CTA `bg-reader-cta text-reader-cta-fg`, "Nanti saja" ghost `text-reader-cta`; galat `role=alert rounded-lg bg-destructive-soft text-destructive`
- **Catatan:** client. Pilihan = `UnlockChoice[]` (bab / bundel). Saldo kurang untuk pilihan termurah → blok `role=status` "Saldo kurang N koin" + saran (bonus cukup / bonus + isi koin / isi koin saja) dan Link ke `/dompet` ("Ambil bonus harian" hanya bila bonus tersedia). Mengirim `expectedCoins`; penjaga ketukan ganda lewat ref; `router.refresh()` setelah berhasil

### ChapterUnlock
- **Path:** components/reader/ChapterUnlock.tsx
- **Dipakai di:** ReadingContent (panel bab terkunci)
- **Referensi desain:** canvas → `BabTerkunci`, `BukaBab`
- **Pola kelas kunci:** tombol `Button w-full bg-reader-fg text-reader-bg enabled:hover:bg-reader-fg/90` "Buka bab ini"
- **Catatan:** client; tema & `announceUnlock` dari `useReadingRoom()`. Kabar: "Bab N terbuka." / "K bab terbuka." / "Bab N sudah terbuka." + "Saldo kamu X koin."

### UnlockNoticeBanner (di ReadingRoom.tsx)
- **Path:** components/reader/ReadingRoom.tsx (ekspor `UnlockNoticeBanner`, `useReadingRoom`)
- **Dipakai di:** ReadingContent (awal `main`, bab terbaca)
- **Referensi desain:** canvas → `BabTerbuka`
- **Pola kelas kunci:** `role=status mb-6 flex items-center gap-2.5 rounded-lg px-3.5 py-3 text-sm ring-1 ring-reader-line ring-inset animate-in fade-in-20 duration-500`, ikon Check `size-5`, judul `strong font-semibold`
- **Catatan:** state kabar disimpan di ReadingRoom (bertahan saat `router.refresh()` mengganti isi bab dari terkunci ke terbaca)

### LibraryContent
- **Path:** components/reader/LibraryContent.tsx
- **Dipakai di:** app/(reader)/rak/page.tsx (dalam Suspense; h1 "Rak saya" `px-4 pb-4 font-serif text-[26px] leading-[34px] font-semibold` di page)
- **Referensi desain:** canvas → `Rak`, `RakKosong`
- **Pola kelas kunci:** daftar `ul flex flex-col gap-3 px-4`; kosong `flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center`, ikon Library `size-11 text-primary` stroke 1.6, h2 `text-xl font-semibold`, CTA Link "Jelajahi cerita" → `/jelajah`
- **Catatan:** data `getLibrary()` (`lib/data/library.ts`)

### LibraryItem
- **Path:** components/reader/LibraryItem.tsx
- **Dipakai di:** LibraryContent
- **Referensi desain:** canvas → `Rak`
- **Pola kelas kunci:** `li flex gap-4 rounded-xl border border-border bg-card p-3.5`; sampul Link `w-22` + `NovelCover size="shelf"` + AgeBadge `absolute right-1.5 bottom-1.5`; judul `font-serif text-base leading-5.5 font-semibold`; keterangan `text-sm text-text-secondary`; progres `role=progressbar h-1 rounded-full bg-secondary` isi `bg-primary`, label `text-[13px] leading-4.5`; tombol Link `buttonVariants({ size: "sm" }) w-full` terisi/garis
- **Catatan:** tanpa bab terbit → StatusBadge (bila `coming_soon`) + "Bab pertama sedang disiapkan.", tanpa tombol. Belum ada progress → "Belum mulai dibaca" + "Mulai baca" ke bab terbit pertama

### CommentsContent
- **Path:** components/reader/CommentsContent.tsx
- **Dipakai di:** app/(reader)/novel/[slug]/komentar/page.tsx (dalam Suspense)
- **Referensi desain:** canvas → `Komentar`, `KomentarMenunggu`
- **Pola kelas kunci:** header `sticky top-0 min-h-15 border-b border-border bg-background py-2 pr-2 pl-1` + `BackButton fallbackHref` + h1 `text-lg font-semibold truncate` + judul novel `text-[13px] text-text-secondary`; main `gap-8 px-4 pt-5 pb-10`; h2 "Komentar (N)" (N = disetujui)
- **Catatan:** ReaderHeader & BottomNav tidak dirender di rute ini (`isCommentsPath`)

### CommentForm
- **Path:** components/reader/CommentForm.tsx
- **Dipakai di:** CommentsContent
- **Referensi desain:** canvas → `Komentar`
- **Pola kelas kunci:** field `rounded-lg border border-input bg-card px-3.5` (input `h-12`, textarea `h-31 py-3 resize-y`), label `text-sm font-semibold`; bantuan + hitungan `text-[13px] text-text-secondary tabular-nums` (penuh → `text-destructive`); tombol `Button w-full` "Kirim komentar"; sukses `role=status bg-success-soft text-success`, galat `role=alert bg-destructive-soft`
- **Catatan:** client; tombol nonaktif sampai nama & isi terisi (bukan spasi). Batas dari server (`COMMENT_NAME_MAX`/`COMMENT_BODY_MAX`). Tanpa sesi → `signIn.anonymous()` dulu

### CommentList
- **Path:** components/reader/CommentList.tsx
- **Dipakai di:** CommentsContent, NovelDetailContent
- **Referensi desain:** canvas → `Komentar`, `KomentarMenunggu`, `DetailNovel`
- **Pola kelas kunci:** `ul flex flex-col gap-6` (preview `gap-5`); avatar inisial `size-10 rounded-full bg-secondary text-sm font-semibold text-secondary-foreground`; nama `strong font-semibold` + waktu (`text-text-secondary`, preview `text-muted-foreground`); isi `text-[15px] leading-[23px] whitespace-pre-line wrap-anywhere`; menunggu: badge `bg-warning-soft text-warning` + Clock "Menunggu persetujuan" + "Hanya kamu yang bisa melihatnya." `text-[13px]`
- **Catatan:** waktu relatif dari `formatRelativeTime` (`lib/dates.ts`). Komentar milik sendiri yang menunggu tampil paling atas dengan "(kamu)"

### DashboardShell
- **Path:** components/dashboard/DashboardShell.tsx
- **Dipakai di:** app/dashboard/(panel)/layout.tsx
- **Referensi desain:** canvas → `DashRingkasan` (sidebar), `DashRingkasanHP` (bilah atas), `DashDrawerHP`
- **Pola kelas kunci:** root `flex min-h-dvh bg-background text-sm leading-5`; sidebar `hidden w-64 dash:block` isi `sticky top-0 h-dvh border-r border-border bg-card px-3 pt-5 pb-4`; merek `font-serif text-[22px] leading-7 font-semibold text-primary` + "Dashboard" `text-[13px] text-text-secondary`; menu `min-h-10 (drawer min-h-11) rounded-lg px-3 py-2 gap-3`, aktif `bg-primary-soft font-semibold text-primary` + `aria-current`, biasa `font-medium hover:bg-accent`; badge komentar `h-5 rounded-sm bg-primary px-2 text-xs text-primary-foreground`; kaki `border-t pt-3.5` nama owner + tombol Keluar `min-h-9 px-2.5`; bilah HP `min-h-15 border-b bg-card dash:hidden` + tombol menu `size-11`; drawer base-ui Dialog `fixed inset-y-0 left-0 w-72 max-w-[84%]` geser dari kiri, backdrop `bg-foreground/50`
- **Catatan:** client. Nama aplikasi dari settings, nama owner dari sesi, jumlah komentar menunggu dari `countPendingComments()`. Keluar = `authClient.signOut()` → `/dashboard/login`

### SummaryContent
- **Path:** components/dashboard/SummaryContent.tsx
- **Dipakai di:** app/dashboard/(panel)/page.tsx (dalam Suspense, fallback `SummarySkeleton`)
- **Referensi desain:** canvas → `DashRingkasan`, `DashRingkasanHP`
- **Pola kelas kunci:** main halaman `gap-6 px-4 pt-5 pb-8 dash:px-10 dash:pt-8 dash:pb-12`, h1 `text-2xl leading-8 font-semibold`; kartu `grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-4`, kartu `rounded-xl border bg-card py-4.5 pr-4 pl-4.5`, angka `text-[21px] leading-[30px] dash:text-[28px] dash:leading-9 font-semibold tabular-nums`; section funnel `rounded-xl border bg-card px-4 pt-5 pb-3 dash:px-6 gap-5`, h2 `text-lg leading-[26px]`; kosong: ikon ChartNoAxesColumn `size-10 text-primary` + Link outline
- **Catatan:** server; `requireAdmin()`; data `lib/data/stats.ts`

### ChapterFunnel
- **Path:** components/dashboard/ChapterFunnel.tsx
- **Dipakai di:** SummaryContent
- **Referensi desain:** canvas → `DashRingkasan` (tabel), `DashRingkasanHP` (daftar)
- **Pola kelas kunci:** sorotan `flex-[1_1_240px] rounded-lg px-4 py-3.5` (`bg-success-soft text-success` membayar, `bg-warning-soft text-warning` berhenti); tabel `hidden dash:block` `min-w-215 border-separate border-spacing-0`, th kolom `text-[13px] text-text-secondary pb-2.5 pr-6`, sel `py-3.5 pr-6 align-top`; batang `mt-1.5 h-1.5 rounded-full bg-secondary` isi `bg-input` / `bg-primary` (dibuka) / `bg-warning` (berhenti); baris sorotan tebal; daftar HP `dash:hidden` `li border-t py-4 gap-2.5`
- **Catatan:** server. Persen layar buka & lanjut dari "melihat", dibuka dari "layar buka"; lebar batang dibatasi 100%

### RangeFilter · NovelSelect · SummarySkeleton
- **Path:** components/dashboard/RangeFilter.tsx, NovelSelect.tsx, SummarySkeleton.tsx
- **Dipakai di:** halaman Ringkasan
- **Referensi desain:** canvas → `DashRingkasan`, `DashRingkasanMemuat`
- **Pola kelas kunci:** grup segmen `rounded-lg border border-input bg-card p-0.5 gap-0.5`, tombol `min-h-11 dash:min-h-9 rounded-[7px] px-3.5 font-semibold`, aktif `bg-primary-soft text-primary` + `aria-pressed`; field ringkas `compactField` (ekspor RangeFilter) `h-12 dash:h-10 rounded-lg border-input bg-card px-3`; kerangka `animate-pulse rounded-sm bg-secondary`
- **Catatan:** client (filter & select) — mengubah search params lewat `router.replace` tanpa scroll; parameter lain dipertahankan

### NovelManager · NovelsContent
- **Path:** components/dashboard/NovelManager.tsx (client), components/dashboard/NovelsContent.tsx (server)
- **Dipakai di:** app/dashboard/(panel)/novel/page.tsx (dalam Suspense)
- **Referensi desain:** canvas → `DashNovel`, `DashNovelHapus`, `DashNovelTolak`, `DashNovelKosong`
- **Pola kelas kunci:** kepala `flex flex-wrap items-end justify-between` h1 + tombol `size="sm" dash:min-h-9`; tabel dalam `overflow-x-auto rounded-xl border bg-card`, `min-w-250 border-separate border-spacing-0`, th `text-[13px] text-text-secondary py-3 pr-4 (pertama pl-5)`, sel `py-3 pr-4` + `border-b` kecuali baris terakhir; judul `th scope=row font-semibold` + slug `text-[13px] text-text-secondary`; 18+ `h-6 rounded-sm border border-input px-2 text-xs`, Umum teks `text-text-secondary`; aksi ghost `min-h-9 px-2.5` (Hapus `text-destructive`); dialog `AlertDialog` `max-w-120 rounded-xl bg-popover p-6 gap-5`, judul `text-lg leading-[26px]`, isi `text-text-secondary`; kosong: ikon Library `size-11 text-primary` + h2 `text-xl` + tombol default
- **Catatan:** switch Tampil optimistis (`useOptimistic`), nonaktif selama menyimpan. Hapus → bila server menolak (`HAS_UNLOCKS`) dialog tolak dengan "Sembunyikan novel". `deleteCopy()` menyusun teks jumlah bab terbit + draf. NovelsContent memanggil `requireAdmin()`

### NovelForm
- **Path:** components/dashboard/NovelForm.tsx
- **Dipakai di:** NovelManager (di dalam `Dialog.Popup` panel kanan `fixed inset-y-0 right-0 w-full max-w-150 bg-popover`, geser dari kanan)
- **Referensi desain:** canvas → `DashNovelForm`
- **Pola kelas kunci:** kepala `border-b py-3.5 pr-3.5 pl-6` judul `text-lg` + tutup `size-11`; isi `overflow-y-auto px-6 py-5 gap-4.5`; field `compactField w-full` (48px HP / 40px desktop), label `text-sm font-semibold`, petunjuk `text-[13px] text-text-secondary`; zona sampul `rounded-lg border border-dashed border-input p-4` (seret: `border-primary bg-primary-soft`), pratinjau `w-28 aspect-2/3`; chip tag `h-7 rounded-md bg-muted pl-2.5 text-[13px]` + tombol hapus `size-7`; label usia segmen `rounded-lg border border-input p-0.5`, aktif `bg-primary-soft text-primary` + `aria-pressed`; kaki `border-t px-6 py-3.5` error `role=alert text-destructive` + Batal/Simpan `size="sm"`
- **Catatan:** client; kirim `FormData` ke `saveNovelAction` (field `tag` berulang, `cover` opsional). Cek tipe/ukuran sampul di browser hanya untuk kenyamanan — server memeriksa isi file. Enter/koma menambah tag, Backspace di input kosong menghapus tag terakhir

### ChapterListContent
- **Path:** components/dashboard/ChapterListContent.tsx
- **Dipakai di:** app/dashboard/(panel)/novel/[id]/bab/page.tsx (dalam Suspense)
- **Referensi desain:** canvas → `DashBab`, `DashBabKosong`
- **Pola kelas kunci:** breadcrumb `text-[13px] text-text-secondary mb-1` (link hover underline); ringkasan `-mt-4 text-text-secondary` "N bab terbit, M draf · K kata terbit"; tabel sama dengan NovelManager (`min-w-220`, sel `py-3.5`); harga Gratis = badge `bg-success-soft text-success`, berbayar = koin + `≈ Rp…` `text-[13px] text-text-secondary`; status Terbit `bg-success-soft text-success`, Draf `border border-dashed border-input text-text-secondary`; jumlah kata `text-right tabular-nums`; kosong: ikon BookOpen `size-11 text-primary` + "Tulis bab pertama"
- **Catatan:** server; `requireAdmin()`; id bukan uuid / tidak ada → 404. Jumlah kata per bab dari SQL (isi bab tidak dikirim)

### ChapterEditor · ChapterEditorContent
- **Path:** components/dashboard/ChapterEditor.tsx (client), components/dashboard/ChapterEditorContent.tsx (server)
- **Dipakai di:** app/dashboard/(panel)/novel/[id]/bab/baru/page.tsx, …/bab/[babId]/page.tsx
- **Referensi desain:** canvas → `DashEditor`
- **Pola kelas kunci:** h1 "Bab N" + badge status; aksi kanan: kabar `role=status font-semibold text-success`, "Hapus bab" ghost `text-destructive`, Simpan draf (outline) + Terbitkan / Simpan perubahan (`size="sm" dash:min-h-9`); baris field Nomor `flex-[0_1_88px]` · Judul `flex-[1_1_240px]` · Harga `flex-[0_1_190px]` (petunjuk "0 berarti gratis"/rupiah); naskah `min-h-120 font-serif text-[17px] leading-[29px] px-5.5 py-5` + kaki "N kata · M paragraf"; pratinjau `max-w-97.5 flex-[1_1_340px]`, kartu `data-reader-theme bg-reader-bg text-reader-fg ring-1 ring-reader-line rounded-xl`, segmen tema Terang/Krem/Gelap `aria-pressed`
- **Catatan:** pratinjau memakai token tema ruang baca yang sama (`data-reader-theme`) dan `splitParagraphs()`. Dialog hapus = AlertDialog seperti NovelManager. Kabar dari URL hanya dari daftar yang dikenal

### SidePanel · PanelHeader · PanelFooter
- **Path:** components/dashboard/SidePanel.tsx
- **Dipakai di:** BannerManager, ShelfManager, PackageManager (NovelManager memakai pola yang sama secara langsung)
- **Referensi desain:** canvas → `DashPaketForm` (520px), `DashBannerForm` (560px), `DashRakForm` / `DashNovelForm` (600px)
- **Pola kelas kunci:** Dialog base-ui `fixed inset-y-0 right-0 w-full max-w-140` (`width="narrow"` → `max-w-130`, `"wide"` → `max-w-150`) `bg-popover`, geser `translate-x-full`; kepala `border-b py-3.5 pr-3.5 pl-6` + tutup `size-11`; kaki `border-t px-6 py-3.5` error `role=alert` + Batal/Simpan `size="sm" dash:min-h-9`
- **Catatan:** client. Isi form = `<form>` anak langsung Popup (`flex h-full flex-col`), body `overflow-y-auto px-6 py-5 gap-4.5`

### OrderButtons
- **Path:** components/dashboard/OrderButtons.tsx
- **Dipakai di:** BannerManager, ShelfManager (tabel & isi rak), GenreManager, PackageManager
- **Referensi desain:** canvas → `DashBanner` kolom Urutan, `DashRakForm`
- **Pola kelas kunci:** nomor `w-5 tabular-nums` + tombol `size-9 rounded-lg hover:bg-accent disabled:opacity-40`, ikon ArrowUp/ArrowDown `size-4.5`
- **Catatan:** label aksesibel "Naikkan/Turunkan <label>"; ujung daftar → tombol nonaktif

### BannerManager · ShelfManager · HomeContentAdmin
- **Path:** components/dashboard/BannerManager.tsx, ShelfManager.tsx (client), HomeContentAdmin.tsx (server: `BannersContent`, `ShelvesContent`)
- **Dipakai di:** app/dashboard/(panel)/banner/page.tsx, app/dashboard/(panel)/rak/page.tsx
- **Referensi desain:** canvas → `DashBanner`, `DashBannerForm`, `DashBannerKosong`, `DashRakBeranda`, `DashRakForm`, `DashRakKosong`
- **Pola kelas kunci:** tabel seperti NovelManager (`min-w-225` / `min-w-190`); judul+ajakan di `th scope=row`; pratinjau banner `rounded-lg bg-surface-secondary p-5` berisi `bannerCardClass(0)` `w-86.5 max-w-full`; penghitung `n/60`; isi rak `ol` dalam `rounded-lg border` baris `border-t py-2 pr-2 pl-3` sampul `mini` w-7 + judul `font-semibold` + meta "Genre · Status" `text-[13px] text-text-secondary`; kosong `min-h-105` ikon `size-11 text-primary`
- **Catatan:** switch tampil optimistis; naik/turun lewat `moveHomeItemAction` (nonaktif selama berjalan). Data `lib/data/home.ts`, action `actions/home.ts`

### GenreManager · PackageManager · CatalogContentAdmin
- **Path:** components/dashboard/GenreManager.tsx, PackageManager.tsx (client), CatalogContentAdmin.tsx (server: `GenresContent`, `PackagesContent`)
- **Dipakai di:** app/dashboard/(panel)/genre/page.tsx, app/dashboard/(panel)/paket-koin/page.tsx
- **Referensi desain:** canvas → `DashGenre` (+ kosong di artboard yang sama), `DashPaket`, `DashPaketForm`, `DashPaketKosong`
- **Pola kelas kunci:** genre: wadah `max-w-215`, kartu tambah `rounded-xl border bg-card px-5 py-4` input `compactField flex-1` + tombol `size="sm"`, tabel `min-w-155`, ubah langsung di baris (input `aria-label="Nama genre"`, Batal/Simpan `size="xs"`), error `text-[13px] text-destructive role=alert`. Paket: tabel `min-w-250`, label badge `h-6 rounded-sm px-2 text-xs` `bg-success-soft text-success` (termurah aktif) / `bg-primary-soft text-primary`, "Tanpa label" `text-text-secondary`; form panel `width="narrow"`, grid 2 kolom koin/bonus, harga dengan awalan "Rp" `pl-9`, ringkasan `grid-cols-3 rounded-lg bg-surface-secondary px-4 py-3.5 aria-live`
- **Catatan:** Enter menambah/menyimpan genre, Escape membatalkan ubah. Isian angka hanya digit; harga tampil "89.000". Switch aktif optimistis. `LoadError` diekspor dari HomeContentAdmin

### ReaderManager · ReaderContentAdmin (ReadersContent, TransactionsContent)
- **Path:** components/dashboard/ReaderManager.tsx (client), components/dashboard/ReaderContentAdmin.tsx (server)
- **Dipakai di:** app/dashboard/(panel)/pembaca/page.tsx, app/dashboard/(panel)/transaksi/page.tsx
- **Referensi desain:** canvas → `DashPembaca`, `DashKoreksi`, `DashPembacaKosong`, `DashTransaksi`, `DashTransaksiKosong`
- **Pola kelas kunci:** tabel pembaca `min-w-230` (nama + kontak `text-[13px] text-text-secondary` di `th scope=row`), badge usia `bg-success-soft text-success` / `bg-warning-soft text-warning`; kabar `role=status rounded-lg bg-success-soft px-3.5 py-3 font-semibold text-success` + ikon Check; dialog koreksi tengah `max-w-120 rounded-xl p-6` dengan segmented `w-54 rounded-lg border-input p-px` (`aria-pressed`, aktif `bg-primary-soft text-primary`), `dl grid-cols-[1fr_auto]`, catatan `bg-info-soft text-info`. Transaksi: saringan `nav aria-label="Saring tipe"` link `aria-current` dalam `rounded-lg border-input bg-card p-0.5`, tabel `min-w-245`, badge tipe (Isi koin success, Bonus primary, Buka bab `bg-muted text-text-secondary`, Koreksi warning), koin `text-success`/`text-destructive` dengan "+"/"−"; muat lagi = Link `buttonVariants outline sm self-center`
- **Catatan:** transaksi server component penuh (tanpa JS). `formatDateTime`/`formatDateKey` baru di `lib/dates.ts`

### CommentModeration · CommentsContentAdmin
- **Path:** components/dashboard/CommentModeration.tsx (client), components/dashboard/CommentsContentAdmin.tsx (server: `CommentsAdminContent`)
- **Dipakai di:** app/dashboard/(panel)/komentar/page.tsx
- **Referensi desain:** canvas → `DashKomentar`, `DashKomentarSemua`, `DashKomentarHapus`, `DashKomentarKosong`
- **Pola kelas kunci:** tab link `-mb-px min-h-11 border-b-2 px-1 font-semibold` aktif `border-primary text-primary` dalam `nav -mt-2 flex gap-6 border-b`; daftar `ul rounded-xl border bg-card` item `-mb-px flex flex-wrap gap-4 border-b px-5 py-4.5` sampul `mini` w-9, isi `flex-[1_1_360px]` (nama `strong` + waktu `text-text-secondary` + badge Menunggu warning / Tampil success / Disembunyikan `bg-muted`), teks `text-[15px] leading-[23px] max-w-[46em]`; aksi Setujui `secondary xs`, Sembunyikan `outline xs`, Hapus `ghost xs text-destructive`; dialog hapus AlertDialog `max-w-120` kutipan “…” + catatan `flex-[1_1_100%]` + "Hapus komentar" destructive
- **Catatan:** setelah aksi, `revalidatePath` memperbarui daftar, hitungan tab, dan badge sidebar

### SettingsForm · SettingsContent
- **Path:** components/dashboard/SettingsForm.tsx (client), components/dashboard/SettingsContent.tsx (server)
- **Dipakai di:** app/dashboard/(panel)/pengaturan/page.tsx
- **Referensi desain:** canvas → `DashPengaturan`, `DashPengaturanSimpan`
- **Pola kelas kunci:** dua kolom `flex flex-wrap gap-8` (kiri `flex-[999_1_480px] gap-5`, kanan `aside` pratinjau `flex-[1_1_300px] max-w-85`); kartu `Section` `rounded-xl border bg-card px-6 pt-5 pb-6 gap-4.5` + `h2 text-base font-semibold`; textarea `compactField h-21 resize-y py-2.5`; angka `w-24` + satuan; peringatan gerbang mati `role=alert bg-warning-soft text-warning font-semibold`; pratinjau gerbang `rounded-xl bg-primary` judul `font-serif text-[42px] leading-12` + lembar `rounded-t-[20px] bg-popover`; toast `fixed right-6 bottom-6 bg-foreground text-card shadow-toast rounded-lg` + tombol Tutup
- **Catatan:** tombol Simpan di header (submit form `contents`). Pratinjau meniru AgeGate (tombol `aria-hidden`)


### PageNotice · halaman 404 & galat
- **Path:** components/reader/PageNotice.tsx (tanpa state, dipakai server & client); app/not-found.tsx, app/(reader)/not-found.tsx, app/(reader)/error.tsx, app/dashboard/(panel)/error.tsx, app/global-error.tsx
- **Referensi desain:** tidak ada artboard — dibangun dari ui-rules.md + ui-tokens.md atas izin user (2026-12-23)
- **Pola kelas kunci:** pola empty state pembaca `flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center`, ikon lucide `size-11 text-primary` stroke 1.6 (BookX untuk 404, CloudOff untuk galat), `h1 mt-2 text-xl leading-7 font-semibold text-balance`, teks `mb-3 max-w-[20em] text-balance text-text-secondary`, satu tombol utama (`buttonVariants()` + `hover:bg-primary-hover`). Root 404 & global-error meniru bingkai pembaca `max-w-120 bg-background ring-1 ring-border` di atas `bg-surface-secondary`. Galat dashboard memakai kotak empty state dashboard `min-h-105 rounded-xl border bg-card`
- **Catatan:** 404 root dipakai juga untuk dashboard (non-admin tidak pernah melihat sidebar); 404 pembaca di dalam shell (di balik gerbang usia). Galat tidak pernah menampilkan pesan asli; tombol "Coba lagi" memanggil `retry()`. global-error punya `<html>/<body>` sendiri + impor globals.css + `<title>`

### Ikon aplikasi
- **Path:** app/icon.svg (favicon modern, sudut membulat), app/favicon.ico (PNG-in-ICO 16/32/48), app/apple-icon.png (180), public/icons/icon-192.png, icon-512.png, icon-maskable-512.png
- **Referensi desain:** tidak ada artboard — dari token atas izin user (2026-12-23)
- **Pola:** buku terbuka (path lucide BookOpen, stroke 1.8) warna `--primary-foreground` #fff9f8 di atas `--primary` #7b2d4b; tanpa huruf karena nama aplikasi bisa diganti. Maskable: buku 46% lebar (dalam zona aman). Dibuat ulang lewat skrip Playwright yang merender SVG (bukan bagian repo)
