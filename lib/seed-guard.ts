/** Why the sample data must not be written here, or null when it may. Production data stays clean (plan, day 15),
 *  unless the deployment is a demo that opts in with DEMO_SEED=1 (remove that variable before launch). */
export function seedRefusal(env: Record<string, string | undefined>, argv: string[]): string | null {
  if ((env.VERCEL_ENV === "production" || env.NODE_ENV === "production") && env.DEMO_SEED !== "1") return "Refusing to seed a production database.";
  if (env.DATABASE_URL && !argv.includes("--remote")) return "DATABASE_URL is set: pass --remote to seed that (non-production) database.";
  return null;
}
