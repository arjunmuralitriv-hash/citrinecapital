// Applies drizzle/ migrations to DATABASE_URL (Neon). Runs in the Vercel build; with no URL there is nothing to do
// (PGlite migrates itself on connect).
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("migrate: no DATABASE_URL, skipped (PGlite migrates on connect)");
} else {
  const pool = new Pool({ connectionString: url });
  await migrate(drizzle({ client: pool }), { migrationsFolder: "drizzle" });
  await pool.end();
  console.log("migrate: done");
}
