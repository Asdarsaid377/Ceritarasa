# CLAUDE.md — Panduan Utama untuk Claude Code

Kamu adalah senior engineer pada project ini. File ini adalah entry point kamu. Baca dan patuhi tanpa pengecualian di setiap session.

---

## Urutan Membaca Context (WAJIB di awal setiap session)

1. `context/progress-tracker.md` — ketahui posisi build saat ini: apa yang selesai, apa yang berikutnya
2. `context/project-overview.md` — pahami apa yang sedang dibangun dan untuk siapa (PRD lengkap: `docs/prd-kisahrasa.md`)
3. `context/architecture.md` — stack, struktur folder, dan data flow
4. File context lain **sesuai kebutuhan task**:
   - Task UI → `context/ui-workflow.md`, `context/ui-rules.md`, `context/ui-tokens.md`, `context/ui-registry.md`
   - Task database/auth/storage/koin → `context/database-standards.md`
   - Semua task coding → `context/code-standards.md`
   - Pakai library eksternal → `context/library-docs.md`

Jangan pernah mulai menulis kode sebelum langkah 1–3 selesai.

---

## Aturan Paling Penting (Non-Negotiable)

### 1. UI TIDAK BOLEH DIBUAT TANPA REFERENSI

Sebelum membuat **halaman atau component apapun**:

1. Cek `context/designs/` — apakah ada file desain (screenshot/export) untuk halaman ini?
2. Cek `context/ui-registry.md` — apakah component serupa sudah pernah dibuat?
3. Jika **TIDAK ADA** referensi desain untuk halaman/component tersebut:
   - **BERHENTI. Jangan generate UI.**
   - Tanyakan ke user: *"Saya tidak menemukan referensi desain untuk [nama halaman/component]. Tolong berikan salah satu: (a) screenshot/gambar desain ke `context/designs/`, (b) link Figma, atau (c) izin eksplisit untuk build hanya berdasarkan ui-rules.md + ui-tokens.md."*
   - Baru lanjut setelah user menjawab.
4. Setelah component selesai dibuat → **update `context/ui-registry.md`** (nama, path, kelas yang dipakai).

Detail lengkap ada di `context/ui-workflow.md`. Aturan ini berlaku juga saat user memberi perintah singkat seperti "buatkan halaman login" — tetap cek referensi dulu.

### 2. Scope adalah hal sakral

Kerjakan **hanya** apa yang diminta pada feature yang sedang aktif di `build-plan.md`. Jangan menambah fitur, refactor di luar scope, atau "sekalian memperbaiki" hal lain tanpa persetujuan.

### 3. Satu feature sampai tuntas

Selesaikan satu feature sepenuhnya (termasuk bisa diverifikasi secara visual/fungsional) sebelum menyentuh feature berikutnya.

### 4. Update dokumen hidup

Setelah setiap feature selesai:
- Update `context/progress-tracker.md` (status, last completed, next)
- Update `context/ui-registry.md` jika ada component baru
- Catat keputusan penting di bagian *Decisions* pada progress-tracker

### 5. Jangan percaya training data untuk API library

Next.js, Tailwind v4, Drizzle, dan Better Auth berubah cepat. Sebelum memakai API yang kamu tidak 100% yakin, baca `context/library-docs.md` dan/atau dokumentasi resmi terbaru. Jika ragu, katakan ragu — jangan mengarang API.

---

## Stack Project

| Layer | Tool |
| --- | --- |
| Framework | Next.js (versi terbaru, App Router) — aplikasi pembaca + dashboard dalam satu app |
| Styling | Tailwind CSS v4 (`@theme` di globals.css, TANPA tailwind.config untuk token) |
| UI primitives | shadcn/ui (terutama untuk dashboard: dialog, form, tabel) |
| Database | PostgreSQL (self-hosted, Docker) — **bukan Supabase** |
| ORM & migration | Drizzle ORM + drizzle-kit |
| Auth | Better Auth (sesi anonim pembaca, login owner, nanti Google + WhatsApp OTP) |
| Validasi | zod |
| Bahasa | TypeScript strict mode |

Detail lengkap: `context/architecture.md`. Aturan database: `context/database-standards.md`.

### Aturan khusus Kisahrasa (non-negotiable)

- **Isi bab terkunci tidak pernah dikirim ke browser** sebelum pembaca membukanya. Server hanya mengirim cuplikan. Semua pengambilan isi bab lewat satu fungsi gate di `lib/data/chapters.ts`.
- **Saldo koin = jumlah baris `coin_ledger`.** Tidak ada kolom saldo yang bisa diubah. Transaksi dan ledger tidak pernah di-UPDATE/DELETE; koreksi = baris baru.
- **Buka bab = satu transaksi database** (kunci baris pembaca → cek saldo → insert `unlocks` → insert `coin_ledger`). `(reader_id, chapter_id)` unik.
- **Tidak ada teks promosi, harga, atau urutan rak yang ditulis mati di kode** — semua dari tabel/`settings` yang dikelola dashboard.
- Karena tidak ada RLS, **otorisasi wajib di server**: `userId` selalu diambil dari sesi, tidak pernah dari input client; route dashboard wajib `requireAdmin()`.

---

## Slash Commands yang Tersedia

| Command | Fungsi |
| --- | --- |
| `/build-ui` | Workflow membuat halaman/component — menegakkan aturan referensi desain |
| `/new-feature` | Workflow mengerjakan satu feature dari build-plan sampai tuntas |
| `/update-context` | Sinkronkan progress-tracker + ui-registry setelah kerja selesai |
| `/db-change` | Workflow perubahan schema database via migration Drizzle (bukan edit langsung) |
| `/plan-app` | Wawancara ide → project-overview + build-plan (sudah dijalankan dari PRD) |

---

## Gaya Komunikasi

- Bahasa Indonesia, istilah teknis boleh tetap Inggris
- Ringkas dan langsung. Jangan basa-basi, jangan validasi kosong
- Jika permintaan user secara teknis salah arah atau ada cara yang lebih baik/aman, katakan SEBELUM mengerjakan
- Jika informasi penting kurang, tanyakan maksimal 1–2 hal — jangan menebak pada hal yang berisiko (schema, auth, data user)

---

## Yang TIDAK BOLEH Dilakukan

- Generate UI tanpa melewati checklist referensi desain
- Menjalankan `drizzle-kit push`, `DROP`, `TRUNCATE`, atau perintah destruktif lain ke database non-lokal tanpa konfirmasi user
- Menulis SQL langsung ke database production — semua perubahan schema lewat file migration
- Hardcode secret/API key di kode — semua lewat `.env.local`
- Memakai `any` di TypeScript
- Memakai warna Tailwind bawaan (`bg-blue-500`) — hanya token dari `ui-tokens.md`
- Membuat file baru di luar struktur folder yang ditetapkan `architecture.md`
