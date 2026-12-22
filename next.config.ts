import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // PGlite (development database) ships WebAssembly; keep it out of the server bundle
  serverExternalPackages: ["@electric-sql/pglite"],
  partialPrefetching: true,
  // PGlite takes one process at a time, so a local build (no DATABASE_URL) prerenders in a single worker
  ...(process.env.DATABASE_URL ? {} : { experimental: { staticGenerationMinPagesPerWorker: 1000 } }),
  // shortcut: no script-src yet (Next's inline scripts need nonces, which would make every page dynamic); add one if third-party HTML ever reaches a page
  // the addresses before the repositioning (22 December 2026); the query string is carried across
  async redirects() {
    return [
      { source: "/buy", destination: "/opportunities", permanent: true },
      { source: "/lease", destination: "/opportunities/lease", permanent: true },
      { source: "/own-a-part", destination: "/opportunities/own-a-part", permanent: true },
      { source: "/list-your-property", destination: "/sell", permanent: true },
    ];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      ],
    }];
  },
  turbopack: {
    // a stray package-lock.json in the home folder would otherwise be taken as the workspace root
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Source maps upload to Sentry only when the client's SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT are set.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
});
