// Opens the database: Neon when DATABASE_URL is set (Vercel), otherwise PGlite (real Postgres in WebAssembly) on disk for
// development, or in memory for tests. No local server or password is needed to build or test.
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema.ts";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export async function connect(url = process.env.DATABASE_URL, dataDir = ".pglite"): Promise<Db> {
  if (url) {
    const { Pool } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-serverless");
    return drizzle({ client: new Pool({ connectionString: url }), schema }) as unknown as Db;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const db = drizzle({ client: new PGlite(dataDir === "memory" ? undefined : dataDir), schema });
  await migrate(db, { migrationsFolder: "drizzle" }); // PGlite is always local, so it migrates itself
  return db as unknown as Db;
}
