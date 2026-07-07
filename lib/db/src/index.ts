import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;
const databaseUrl = process.env.DATABASE_URL;

type Database = ReturnType<typeof drizzle<typeof schema>>;

export const hasDatabaseUrl = Boolean(databaseUrl);

function missingDatabaseUrlError(): Error {
  return new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

function missingDatabaseUrlProxy<T extends object>(): T {
  return new Proxy({} as T, {
    get() {
      throw missingDatabaseUrlError();
    },
  });
}

export const pool: pg.Pool = databaseUrl
  ? new Pool({ connectionString: databaseUrl })
  : missingDatabaseUrlProxy<pg.Pool>();

export const db: Database = databaseUrl
  ? drizzle(pool, { schema })
  : missingDatabaseUrlProxy<Database>();

export * from "./schema";
