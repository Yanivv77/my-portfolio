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
  // No "X-Powered-By: Next.js" on every response.
  poweredByHeader: false,
  // Case studies no longer shown: Siftt's old links land on Selected work.
  // IdeaRank's, and Scout's that led to it, land on Other work, where it is
  // listed for now; when it returns, drop its redirect and point Scout's
  // back to it.
  async redirects() {
    return [
      { source: "/work/siftt", destination: "/#work", permanent: false },
      { source: "/work/scout", destination: "/#other-work", permanent: false },
      {
        source: "/work/idearank",
        destination: "/#other-work",
        permanent: false,
      },
    ];
  },
  // Baseline response headers. Only the frame-ancestors part of a CSP is
  // set: the site can't be framed elsewhere, and nothing it loads is
  // restricted (a full script policy would need nonces for Next's inline
  // scripts). Vercel adds HSTS itself.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
      // Recordings and full-size screens: kept for 30 days instead of checked
      // on every visit. A replaced file gets a new name (README).
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
    ];
  },
};

export default nextConfig;
