// Khusus CLI Better Auth — tidak diimpor aplikasi. Regenerate tabel auth setelah mengubah lib/auth-options.ts:
//   npx auth@1.7.31 generate --config db/auth-cli.ts --output db/schema/auth.ts --yes
// lalu `npm run db:generate -- --name <nama>` dan baca SQL-nya sebelum migrate.
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { authOptions } from "../lib/auth-options";

// CLI hanya membaca bentuk schema; tidak ada koneksi database yang dibuka.
export const auth = betterAuth({
  ...authOptions,
  database: drizzleAdapter({}, { provider: "pg" }),
});
