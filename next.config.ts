
import type { NextConfig } from "next";

/**
 * Security headers sent with every page and API response.
 * The Content-Security-Policy is limited to rules that do not depend on
 * inline scripts (the site uses them for the theme and structured data):
 * it blocks other sites from framing the archive, plugins and <base> hijacking.
 */
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'self'",
      "upgrade-insecure-requests",
    ].join("; "),
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  /* SECURITY */
  poweredByHeader: false,

  // "Status" opens Charts. The page itself sends /status there; this keeps the language of the address.
  async redirects() {
    return [{ source: "/:lang(pt|ko|ja)/status", destination: "/:lang/status/charts", permanent: false }];
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Monster Stage test version: hidden link only, never indexed (page and its images).
      {
        source: "/games/monster-stage/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/games/monster-stage",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // The app's service worker must always be re-checked so updates reach installed phones.
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },

  /* IMAGES: resized by the site itself (src/app/photo), not by Vercel's paid optimizer. */
  images: {
    loader: "custom",
    loaderFile: "./src/lib/app/image-loader.ts",
    // Keep in step with photoWidths in src/lib/app/site-photos.ts.
    imageSizes: [48, 96, 160, 256, 384],
    deviceSizes: [640, 828, 1200, 1920],
  },

  /* CACHE AND PARTIAL PRE-RENDERING */
  cacheComponents: true,
  partialPrefetching: true,

  /* APP: keep navigations pending (and retry) when the phone loses connection */
  experimental: {
    useOffline: true,
  },

  /* TURBOPACK */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
