import { defineConfig } from "drizzle-kit";

// Migrations are generated from lib/db/schema.ts and applied by lib/db/migrate.ts (PGlite locally, Neon in production).
export default defineConfig({ dialect: "postgresql", schema: "./lib/db/schema.ts", out: "./drizzle" });
