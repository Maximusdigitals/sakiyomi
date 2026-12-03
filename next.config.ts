import type { NextConfig } from "next";

// GitHub Pages hosting: when GITHUB_PAGES=true, the app is built as a
// static export under the /sakiyomi base path, which is where a project
// site lives: https://maximusdigitals.github.io/sakiyomi/
// Local dev / a server deploy leaves both unset, so nothing changes there.
// A static export has no server, so /api/price is removed for the export
// build (see DEPLOY-CHECKLIST.md) and the client fetches Jupiter directly
// from the player's browser instead (src/lib/price.ts — CORS-proven).
const isPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(isPages
    ? {
        output: "export" as const,
        basePath: "/sakiyomi",
        assetPrefix: "/sakiyomi/",
        // Emit /sakiyomi/index.html (not sakiyomi.html) so GitHub
        // Pages serves the /sakiyomi/ URL as a directory.
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
  /* config options here */
  // Cache Components (which implies Partial Prerendering) cannot be
  // enabled in export mode, so both are off for the GitHub Pages static
  // export only. A static site has no server to cache for anyway.
  cacheComponents: !isPages,
  partialPrefetching: !isPages,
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
