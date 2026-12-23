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
