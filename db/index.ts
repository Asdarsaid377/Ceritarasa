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
  // DATABASE_POOL_MAX opsional (default 10). PGlite (DB uji lokal sementara) wajib 1: ia hanya
  // punya satu sesi, sehingga query paralel dari beberapa koneksi saling bertabrakan.
  const poolMax = Number(process.env.DATABASE_POOL_MAX ?? 10);
  if (!Number.isInteger(poolMax) || poolMax < 1) {
    throw new Error("DATABASE_POOL_MAX harus bilangan bulat ≥ 1");
  }
  return postgres(databaseUrl, { max: poolMax });
}

const sql = globalThis.__kisahrasaSql ?? createSqlClient();
if (process.env.NODE_ENV !== "production") {
  globalThis.__kisahrasaSql = sql;
}

export const db = drizzle({ client: sql, schema, casing: "snake_case" });
