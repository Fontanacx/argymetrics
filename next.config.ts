import type { NextConfig } from "next";
import { ENTITY_LOGO_SOURCES } from "./lib/constants/banks";

const nextConfig: NextConfig = {
  // Don't expose the Next.js version in HTTP headers
  poweredByHeader: false,

  images: {
    remotePatterns: ENTITY_LOGO_SOURCES.map(({ hostname, path }) => ({
      protocol: "https" as const,
      hostname,
      pathname: `${path}*`,
      search: "",
    })),
    // Bank logos barely change and their servers are slow: keep them 31 days.
    minimumCacheTTL: 2_678_400,
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            // Enforces HTTPS for 2 years, includes subdomains, eligible for preload list
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            // Disallows access to camera, microphone, and geolocation browser APIs
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
