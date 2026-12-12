import { test } from "node:test";
import assert from "node:assert/strict";
import { seedRefusal } from "./seed-guard.ts";

test("local PGlite may be seeded", () => assert.equal(seedRefusal({}, []), null));
test("a production deployment is never seeded", () => {
  assert.match(seedRefusal({ VERCEL_ENV: "production", DATABASE_URL: "postgres://x" }, ["--remote"]) ?? "", /production/);
  assert.match(seedRefusal({ NODE_ENV: "production" }, []) ?? "", /production/);
});
test("a remote database needs --remote (e.g. a Neon preview branch)", () => {
  assert.match(seedRefusal({ DATABASE_URL: "postgres://x" }, []) ?? "", /--remote/);
  assert.equal(seedRefusal({ DATABASE_URL: "postgres://x", VERCEL_ENV: "preview" }, ["--remote"]), null);
});
test("a demo production opts in with DEMO_SEED=1, and still needs --remote", () => {
  assert.equal(seedRefusal({ VERCEL_ENV: "production", DEMO_SEED: "1", DATABASE_URL: "postgres://x" }, ["--remote"]), null);
  assert.match(seedRefusal({ VERCEL_ENV: "production", DEMO_SEED: "1", DATABASE_URL: "postgres://x" }, []) ?? "", /--remote/);
  assert.match(seedRefusal({ VERCEL_ENV: "production", DEMO_SEED: "0" }, ["--remote"]) ?? "", /production/);
});
