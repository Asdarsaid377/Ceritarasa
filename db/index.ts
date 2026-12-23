import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

type SqlClient = ReturnType<typeof postgres>;

declare global {
  // Cache client di dev agar hot reload tidak membuka koneksi baru setiap kali
  var __kisahrasaSql: SqlClient | undefined;
}

function createSqlClient(): SqlClient {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL belum diisi di .env.local");
  }
  return postgres(databaseUrl, { max: 10 });
}

const sql = globalThis.__kisahrasaSql ?? createSqlClient();
if (process.env.NODE_ENV !== "production") {
  globalThis.__kisahrasaSql = sql;
}

export const db = drizzle({ client: sql, schema, casing: "snake_case" });
