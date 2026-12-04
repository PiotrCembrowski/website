import type { NextConfig } from "next";

/**
 * Fully static export: `next build` writes a plain static site to `out/`.
 * No server features (Server Actions, request-reading route handlers,
 * cookies, headers/redirects/rewrites, proxy, ISR, image optimization).
 */
const nextConfig: NextConfig = {
  output: "export",
  // `/games/tower-defense` → `out/games/tower-defense.html`. Canonicals use
  // the same no-trailing-slash form. See README → Deployment.
  trailingSlash: false,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
