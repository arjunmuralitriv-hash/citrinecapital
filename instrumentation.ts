import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "@/lib/sentry-options";

// Error reporting on the server; off until NEXT_PUBLIC_SENTRY_DSN is set.
export function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (dsn) Sentry.init(sentryOptions(dsn, process.env.VERCEL_ENV ?? "development"));
}

export const onRequestError = Sentry.captureRequestError;
