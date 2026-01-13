import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the TODO-guard test run a throwaway build without touching .next/.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // 60 for full-bleed posters under a scrim; 75 (the default) everywhere else.
  images: { qualities: [60, 75] },
  // Allow cross-origin dev requests from the WSL2 host IP (Next 16 blocks these by default).
  allowedDevOrigins: ["172.27.40.71"],
  // React <ViewTransition> on navigations: the card → case-study morph.
  experimental: { viewTransition: true },
};

export default nextConfig;
