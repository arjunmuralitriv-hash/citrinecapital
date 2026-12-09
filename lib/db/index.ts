import "server-only";
import { connect, type Db } from "./connect.ts";

// One connection per server process; kept on globalThis so dev reloads don't open PGlite's folder twice.
const g = globalThis as { __db?: Promise<Db> };
export const getDb = () => (g.__db ??= connect());
export * as t from "./schema.ts";
