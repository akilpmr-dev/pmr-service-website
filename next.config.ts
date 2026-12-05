import type { NextConfig } from "next";
import { secureApiUrl } from "./src/config/integration";

/**
 * Content-Security-Policy (Next.js "Without Nonces" pattern, see
 * node_modules/next/dist/docs/app/guides/content-security-policy.md).
 * The page is statically prerendered, so nonces are not possible and
 * 'unsafe-inline' is required for Next.js's inline bootstrap scripts.
 *
 * Allowed third parties (docs/WEBSITE_INTEGRATION.md §13):
 *  - https://challenges.cloudflare.com  Turnstile script + iframe
 *  - the partner-id API origin (<SUPABASE_URL>) for API calls and QR images
 */
const isDev = process.env.NODE_ENV === "development";
const apiUrl = secureApiUrl(process.env.NEXT_PUBLIC_PARTNER_API_URL);
const apiOrigin = apiUrl ? new URL(apiUrl).origin : "";
const turnstile = "https://challenges.cloudflare.com";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${turnstile}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${apiOrigin ? ` ${apiOrigin}` : ""}`,
  "font-src 'self'",
  `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ""}${isDev ? " ws: wss:" : ""}`,
  `frame-src ${turnstile}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [{ key: "Content-Security-Policy", value: csp }],
      },
    ];
  },
};

export default nextConfig;
