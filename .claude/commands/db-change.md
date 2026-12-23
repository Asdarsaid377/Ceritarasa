---
description: Perubahan schema database via migration Drizzle
---

Perubahan yang diminta: $ARGUMENTS

Workflow:

1. Baca `context/database-standards.md` secara penuh (terutama Konvensi Schema, Pemetaan Model Data PRD, dan Aturan Transaksi Koin).
2. Baca file di `db/schema/` dan migration terakhir di `db/migrations/` untuk memahami schema saat ini.
3. Ubah definisi tabel di `db/schema/<domain>.ts`. Sertakan constraint unik, foreign key, index, dan default timestamp yang dibutuhkan.
4. Generate migration baru: `npx drizzle-kit generate --name <nama_perubahan>`. Untuk trigger/SQL khusus: `npx drizzle-kit generate --custom --name <nama>`. JANGAN mengedit migration lama yang sudah pernah di-apply.
5. Tampilkan SQL hasil generate ke user dan jelaskan dampaknya (terutama DROP, rename, kolom NOT NULL baru pada tabel berisi data) SEBELUM apply.
6. Apply lokal: `npx drizzle-kit migrate`. Untuk database non-lokal: apply hanya setelah konfirmasi eksplisit user.
7. Update `db/seed.ts` jika tabel baru butuh data awal.
8. Jika tabel baru tidak ada di PRD, tambahkan di tabel "Pemetaan Model Data PRD" pada `database-standards.md`.
9. Catat perubahan schema di `context/progress-tracker.md` bagian Notes/Decisions.

Larangan keras: `drizzle-kit push` ke database non-lokal, DROP/TRUNCATE tanpa konfirmasi, SQL manual langsung ke production, UPDATE/DELETE pada `coin_ledger` atau `unlocks`.
