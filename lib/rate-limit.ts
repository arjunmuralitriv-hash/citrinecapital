import { sql } from "drizzle-orm";
import type { Db } from "./db/connect.ts";
import { rateLimit } from "./db/schema.ts";

/**
 * True while `key` has had fewer than `max` calls in the last `windowMs`; counts this call. Shares Better Auth's
 * rate_limit table, with our own key prefixes. One upsert, so two requests at once can't both slip through on a stale read.
 */
export async function allow(db: Db, key: string, max: number, windowMs: number, now = Date.now()): Promise<boolean> {
  const expired = sql`${rateLimit.lastRequest} < ${now - windowMs}`;
  const [row] = await db.insert(rateLimit)
    .values({ id: key, key, count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${expired} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: sql`case when ${expired} then ${now} else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({ count: rateLimit.count });
  return row.count <= max;
}
