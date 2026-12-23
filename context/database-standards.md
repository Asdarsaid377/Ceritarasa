# Database Standards — PostgreSQL + Drizzle + Better Auth

Semua aturan database, auth, koin, dan penyimpanan file untuk Kisahrasa. Project ini **tidak memakai Supabase** — tidak ada RLS otomatis, tidak ada anon key. Konsekuensinya: **seluruh otorisasi ditegakkan di server**, dan database dijaga dengan constraint + transaksi.

---

## Environment Variables

```bash
# .env.local — JANGAN pernah di-commit
DATABASE_URL=postgres://kisahrasa:kisahrasa@localhost:5432/kisahrasa
DATABASE_POOL_MAX=10          # opsional; 1 untuk PGlite (satu sesi — query paralel bertabrakan)
BETTER_AUTH_SECRET=...        # string acak panjang
BETTER_AUTH_URL=http://localhost:3000
ADMIN_EMAIL=...               # email owner, di-seed sebagai role admin
ADMIN_PASSWORD=...            # hanya dipakai seed lokal
UPLOAD_DIR=./storage/uploads
```

Aturan:

- Tidak ada env database/auth dengan prefix `NEXT_PUBLIC_`
- `db/index.ts` dan semua `lib/data/*` diawali `import "server-only"` agar tidak bisa ter-import ke Client Component
- `.env.example` selalu di-update saat ada env baru

---

## Koneksi

```typescript
// db/index.ts
import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const client = postgres(process.env.DATABASE_URL!);
export const db = drizzle(client, { schema });
```

Catatan: snippet ini harus diverifikasi ke dokumentasi Drizzle versi terpasang saat feature 01 (API inisialisasi pernah berubah). Di mode dev, cegah koneksi berlipat akibat hot reload dengan menyimpan client di `globalThis`.

---

## Konvensi Schema

- Nama tabel & kolom: `snake_case` di database, `camelCase` di TypeScript (pakai opsi `casing: "snake_case"` Drizzle atau nama kolom eksplisit — pilih satu di feature 01 dan catat)
- Primary key tabel domain: `uuid` dengan `defaultRandom()`. Tabel Better Auth memakai `text` id bawaannya — foreign key ke user bertipe `text`
- Kolom user: `reader_id text not null references "user"(id) on delete cascade` (kecuali `coin_ledger`/`unlocks`: `on delete restrict` — riwayat uang tidak boleh hilang diam-diam)
- Timestamp: `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()` (update lewat `$onUpdate` Drizzle)
- **Uang & koin selalu integer**: `coins integer`, `amount_idr integer` (rupiah tanpa desimal). Dilarang `real`/`float`
- Enum status pakai `pgEnum` atau `text` + check constraint: `chapter_state` (`draft`, `published`), `novel_status` (`ongoing`, `completed`, `coming_soon`), `comment_state` (`pending`, `approved`, `hidden`), `ledger_type` (`topup`, `package_bonus`, `daily_bonus`, `unlock`, `adjustment`)
- Index untuk setiap foreign key yang dipakai di filter, dan untuk kolom urut (`sort`)

## Pemetaan Model Data PRD

| Tabel PRD | Implementasi | Catatan |
| --- | --- | --- |
| `readers` | tabel `user` Better Auth + kolom tambahan `role`, `age_confirmed_at`, `is_anonymous`, `phone_number` | Tidak membuat tabel `readers` terpisah |
| `novels` | `novels` + kolom `slug` (unik, untuk URL), `word_count` (dihitung), `age_rating` (`all`, `18+`) | `tags` = `text[]`; `author_id` → `user.id` (siap untuk penulis lain) |
| `chapters` | `chapters` | Unik `(novel_id, no)`. `price = 0` berarti gratis. `body` teks polos (paragraf dipisah baris kosong) — **tidak menyimpan HTML** |
| `shelves.novel_ids` | `uuid[]` berurutan | Urutan isi rak = urutan array |
| `unlocks` | `unlocks` | Unik `(reader_id, chapter_id)` |
| `coin_ledger` | `coin_ledger` | `coins` bertanda: positif = masuk, negatif = keluar. Unik `(reader_id, type, ref)` untuk mencegah bonus harian ganda / webhook ganda |
| `settings` | `settings (key text pk, value jsonb)` | Divalidasi zod saat dibaca |
| — (tambahan) | `library_items (reader_id, novel_id)` | "Rak saya" — PRD belum punya tabelnya |
| — (tambahan) | `reading_events (reader_id, novel_id, chapter_id, type, created_at)` | Untuk tujuan bisnis ke-3: di bab berapa pembaca membayar / berhenti. `type`: `chapter_view`, `chapter_finish`, `unlock_prompt`, `unlock` |
| — (tambahan) | `notifications` | Rilis tertutup: bab baru dari novel yang disimpan |
| — (rilis tertutup) | `payment_orders` | Order QRIS: status, gateway ref, amount; ledger `topup` hanya ditulis saat webhook sukses |

Setiap penyimpangan baru dari PRD dicatat di tabel ini + `progress-tracker.md`.

### Status implementasi (feature 02)

- Schema: `db/schema/catalog.ts`, `coins.ts`, `reader.ts`, `settings.ts`; kolom timestamp bersama di `columns.ts`
- Migration: `0000_init_schema.sql` (tabel, enum, constraint, index) dan `0001_ledger_immutability.sql` (trigger append-only)
- FK `reader_id` / `author_id` ditambahkan di feature 03 (`0002_auth_users.sql`): RESTRICT untuk `coin_ledger` & `unlocks`, CASCADE untuk `comments`, `progress`, `library_items`, `reading_events`; `novels.author_id` SET NULL
- Enum `age_rating`: `general` | `adult` (adult = label 18+)
- `progress.position` = posisi gulir per mil (0–1000)
- `shelves.novel_ids` tanpa FK per elemen — query rak wajib menyaring id yang tidak ada / novel tersembunyi
- Check constraint `coin_ledger_coins_sign`: `unlock` wajib negatif; `topup`, `package_bonus`, `daily_bonus` wajib positif; `adjustment` tidak boleh 0. **Database tidak mencegah saldo negatif** — itu tugas transaksi buka bab (kunci baris + cek saldo)
- `comments.author_name` (feature 12, `0004_comment_author_name.sql`): nama tampilan diisi pembaca per komentar (1–40 karakter, check constraint) — yang disetujui owner = yang tampil, tidak ikut berubah bila pembaca memakai nama lain. Baris lama diisi "Pembaca" lalu default dicabut. Batas aplikasi: nama ≤ 40, isi ≤ 500 (`lib/data/comments.ts`); database mengizinkan isi s.d. 2000. Pembaca hanya menerima `approved` + `pending` miliknya sendiri; `hidden` tidak pernah dikirim
- Seed menolak berjalan bila tabel `novels` sudah berisi data. Untuk mengulang dari nol di lokal: `docker compose down -v` lalu migrate + seed lagi (TRUNCATE `coin_ledger`/`unlocks` ditolak trigger)

---

## Perubahan Schema — Hanya Lewat Migration

1. Ubah file di `db/schema/`
2. `npx drizzle-kit generate --name <nama_perubahan>` → file SQL baru di `db/migrations/`
3. Baca SQL hasil generate, pastikan tidak ada DROP/rename yang tidak disengaja
4. Apply lokal: `npx drizzle-kit migrate`
5. Produksi: migrate dijalankan saat deploy, setelah konfirmasi user

SQL yang tidak bisa diekspresikan schema Drizzle (trigger, check khusus) → `npx drizzle-kit generate --custom --name <nama>` lalu tulis SQL-nya manual.

Aturan:

- **`drizzle-kit push` hanya boleh ke database lokal**, dan sebaiknya tidak dipakai sama sekali setelah migration pertama ada
- Satu migration = satu perubahan logis
- Migration tidak boleh diedit setelah pernah di-apply — buat migration baru untuk koreksi
- Type diturunkan dari schema (`typeof novels.$inferSelect`), tidak ditulis manual

---

## Otorisasi (pengganti RLS)

- Sesi dibaca di server: `auth.api.getSession({ headers: await headers() })` dibungkus di `lib/session.ts`:
  - `getReader()` → reader atau `null`
  - `requireReader()` → reader atau redirect ke gerbang usia / `/masuk`
  - `requireAdmin()` → hanya `role = 'admin'`, selain itu `notFound()`/redirect
- **`readerId` selalu dari sesi**, tidak pernah dari parameter form/URL
- Setiap Server Action dashboard memanggil `requireAdmin()` di baris pertama — `proxy.ts` hanya lapisan kenyamanan, bukan pengaman
- Query milik pembaca selalu difilter `where reader_id = session.user.id`

## Gate Bab Terkunci

- Satu-satunya pintu isi bab: `lib/data/chapters.ts → getChapterForReader(readerId | null, novelSlug, no)`
- Kembalian bertipe union: `{ locked: false, body }` atau `{ locked: true, excerpt, price }`. Saat terkunci, `body` **tidak di-select dari database** sama sekali
- Bab `draft` dan novel `visible = false` tidak bisa diakses pembaca (owner bisa lewat pratinjau dashboard)
- Cuplikan = 2 paragraf pertama (konstanta di `lib/data/chapters.ts`), **dipotong oleh PostgreSQL** (`regexp_split_to_array` + slice) — kolom `body` bab terkunci tidak pernah keluar dari database
- `progress` hanya disimpan untuk bab yang bisa dibaca; event `chapter_view`/`chapter_finish` hanya untuk bab terbaca, `unlock_prompt` hanya untuk bab terkunci — divalidasi di server (`lib/data/chapters.ts`)

---

## Koin — Aturan Transaksi

**Saldo** = `select coalesce(sum(coins), 0) from coin_ledger where reader_id = $1`. Tidak ada kolom saldo.

**Buka bab / bundel** — satu `db.transaction`:

1. Kunci baris pembaca: `select id from "user" where id = $1 for update` (mencegah dua pembukaan paralel menghabiskan saldo yang sama)
2. Ambil bab yang belum dibuka + harga saat ini
3. Hitung saldo; jika kurang → kembalikan `{ success: false, error: "INSUFFICIENT_BALANCE" }` (UI mengarahkan ke dompet)
4. Insert `unlocks` (`price_paid` = harga saat itu) dengan `on conflict (reader_id, chapter_id) do nothing`
5. Insert satu baris `coin_ledger` type `unlock`, `coins` negatif, `ref` = id bab atau `bundle:<novelId>:<timestamp>`
6. Jika tidak ada unlock baru yang tercatat (ketukan ganda), jangan potong koin

Bundel: total harga bab sisa × (1 − `bundle_discount_percent` dari settings), dibulatkan ke bawah; `price_paid` per bab dibagi proporsional (sisa pembulatan ke bab terakhir) agar jumlahnya sama dengan koin terpotong.

**Implementasi (feature 10):** `unlockChapters()` di `lib/data/coins.ts` (kunci baris lewat Drizzle `.for("update")`), aturan bundel & pembagian di `lib/pricing.ts` (`bundleOffer`, `splitBundlePrice`, diuji). "Bab sisa" = semua bab berbayar terbit novel itu yang belum dibuka (bukan hanya setelah bab yang sedang dibaca); bundel hanya untuk ≥ 2 bab dan diskon > 0. Client mengirim `expectedCoins` (harga yang dikonfirmasi); bila harga/isi bundel berubah → `PRICE_CHANGED`, tidak ada potongan. Bundel: `note` ledger = `"<n> bab · <judul novel>"` (dibaca riwayat Dompet). Transaksi juga mencatat `reading_events` type `unlock` per bab. Uji paralel di lokal memakai PGlite (satu koneksi, transaksi otomatis berurutan) — **ulangi uji dua permintaan paralel di PostgreSQL sungguhan** sebelum rilis tertutup.

**Bonus harian**: ledger type `daily_bonus`, `ref` = tanggal `YYYY-MM-DD` zona `Asia/Jakarta`. Constraint unik `(reader_id, type, ref)` menjamin sekali sehari.

**Imutabilitas**: migration custom menambahkan trigger yang menolak `UPDATE`, `DELETE`, dan `TRUNCATE` pada `coin_ledger` dan `unlocks` (`0001_ledger_immutability.sql`). Koreksi saldo dari dashboard = insert baris `adjustment` dengan catatan alasan.

**Mengubah harga bab** tidak menyentuh `unlocks` — akses lama tetap berlaku.

---

## Auth (Better Auth)

- Opsi (field tambahan, plugin) di `lib/auth-options.ts`; instance server di `lib/auth.ts` dengan `drizzleAdapter(db, { provider: "pg", schema })`; handler di `app/api/auth/[...all]/route.ts`
- Tabel auth di-generate dengan CLI Better Auth ke `db/schema/auth.ts`, lalu ikut migration drizzle-kit biasa:
  `npx auth@1.7.31 generate --config db/auth-cli.ts --output db/schema/auth.ts --yes`
  **Setelah regenerate, tambahkan lagi `{ withTimezone: true }` di setiap `timestamp(...)`** (CLI menghasilkan `timestamp` tanpa zona; jika lupa, `db:generate` akan memunculkan ALTER ke `timestamp` — tolak dan perbaiki)
- Prototipe: plugin `anonymous` (sesi dibuat saat konfirmasi usia) + email/password khusus owner (`disableSignUp: true`)
- Field tambahan `user.role` (`reader` | `admin`, default `reader`) dan `user.age_confirmed_at`, keduanya `input: false` — client tidak bisa mengisinya (`update-user` menolak dengan `FIELD_NOT_ALLOWED`). Check constraint `user_role_check` di migration `0003`
- Owner dibuat `db/seed.ts` dari `ADMIN_EMAIL`/`ADMIN_PASSWORD` (user `role = 'admin'` + account `providerId = 'credential'`, hash `better-auth/crypto`); idempoten, tidak pernah menimpa password
- Plugin anonymous menghapus user anonim setelah user itu login ke akun lain. Jika user anonim punya `coin_ledger`/`unlocks`, penghapusan ditolak FK RESTRICT (login tetap berhasil, Better Auth hanya mencatat error) — feature 22 wajib memindahkan data di `onLinkAccount` sebelum penghapusan
- Rilis tertutup: Google OAuth + plugin `phoneNumber` (OTP dikirim lewat provider WhatsApp). Saat pembaca anonim mendaftar, data (unlocks, ledger, progress, rak) dipindah ke akun baru lewat hook link akun — wajib dites
- Session via cookie httpOnly — jangan simpan token di localStorage
- **Verifikasi nama plugin & API ke dokumentasi Better Auth versi terpasang** sebelum implementasi (lihat `library-docs.md`)

---

## Penyimpanan File

- Sampul disimpan di `UPLOAD_DIR/covers/<uuid>.<ext>`; database hanya menyimpan path relatif
- Validasi tipe (jpg/png/webp) dan ukuran (≤ 2 MB) di Server Action
- Disajikan lewat `app/api/files/[...path]/route.ts` (cegah path traversal: tolak `..`, resolve lalu cek prefix `UPLOAD_DIR`)
- Jangan menulis ke `public/` saat runtime — file yang ditambahkan setelah build tidak disajikan

---

## Query Patterns

- Select kolom eksplisit untuk tabel besar (`chapters` — jangan ikut ambil `body` di daftar bab)
- Selalu handle error:

```typescript
try {
  const rows = await db
    .select({ id: chapters.id, no: chapters.no, title: chapters.title, price: chapters.price })
    .from(chapters)
    .where(and(eq(chapters.novelId, novelId), eq(chapters.state, "published")))
    .orderBy(asc(chapters.no));
  return { success: true, data: rows };
} catch (error) {
  console.error("[data/chapters.list]", error);
  return { success: false, error: "Daftar bab gagal dimuat" };
}
```

---

## Operasional

| Hal | Aturan |
| --- | --- |
| Backup | Cron `pg_dump` harian + salinan `UPLOAD_DIR`, simpan di luar server. Tes restore minimal sekali sebelum rilis tertutup |
| Versi PostgreSQL | Pin tag image Docker (mis. `postgres:17`), update terencana |
| Perintah destruktif | `DROP`, `TRUNCATE`, `drizzle-kit push`, hapus volume Docker → hanya lokal, atau dengan konfirmasi eksplisit user |
| Data contoh | Seed hanya dijalankan di lokal / instance baru, tidak menimpa data produksi |
