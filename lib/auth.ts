import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@/db";
import * as schema from "@/db/schema";
import { authOptions } from "@/lib/auth-options";

// Instance Better Auth untuk server. Opsi (field, plugin) ada di lib/auth-options.ts.
export const auth = betterAuth({
  ...authOptions,
  database: drizzleAdapter(db, { provider: "pg", schema }),
});

export type AuthSession = typeof auth.$Infer.Session;
