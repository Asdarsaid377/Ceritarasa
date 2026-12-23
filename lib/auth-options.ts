import type { BetterAuthOptions } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { anonymous } from "better-auth/plugins/anonymous";

// Opsi Better Auth tanpa koneksi database. Dipakai oleh lib/auth.ts (aplikasi) dan db/auth-cli.ts (CLI generate),
// karena CLI Better Auth tidak bisa memuat file yang mengimpor "server-only".
export const authOptions = {
  user: {
    additionalFields: {
      // "admin" hanya diberikan lewat seed (ADMIN_EMAIL). input: false = tidak bisa diisi dari request client.
      role: {
        type: ["reader", "admin"],
        required: true,
        defaultValue: "reader",
        input: false,
      },
      // Diisi saat pembaca menekan "Saya 18 tahun ke atas" di gerbang usia (feature 04)
      ageConfirmedAt: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },
  // Email + password hanya untuk owner. Pendaftaran publik ditutup; akun owner dibuat oleh db/seed.ts.
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
  plugins: [
    // Pembaca tanpa daftar: sesi anonim dibuat saat konfirmasi usia (feature 04).
    // Pemindahan data saat link ke akun Google/WhatsApp (onLinkAccount) dikerjakan di feature 22.
    anonymous(),
    // Wajib terakhir: agar Server Action bisa menulis cookie sesi
    nextCookies(),
  ],
} satisfies BetterAuthOptions;
