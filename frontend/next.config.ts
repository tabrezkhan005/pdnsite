import type { NextConfig } from "next";

function backendOrigin(): string | null {
  const raw = process.env.BACKEND_URL || process.env.API_ORIGIN;
  if (!raw) return null;
  return raw.replace(/\/+$/, "").replace(/\/api$/, "");
}

function mediaRemotePatterns(): NonNullable<NextConfig["images"]>["remotePatterns"] {
  const patterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
    {
      protocol: "http",
      hostname: "localhost",
      port: "8000",
      pathname: "/media/**",
    },
    {
      protocol: "http",
      hostname: "127.0.0.1",
      port: "8000",
      pathname: "/media/**",
    },
    {
      protocol: "https",
      hostname: "**.amazonaws.com",
      pathname: "/**",
    },
    {
      protocol: "https",
      hostname: "**.cloudfront.net",
      pathname: "/**",
    },
    {
      protocol: "https",
      hostname: "**.r2.dev",
      pathname: "/**",
    },
  ];

  const custom = process.env.NEXT_PUBLIC_MEDIA_HOSTNAME || process.env.AWS_S3_CUSTOM_DOMAIN;
  if (custom) {
    const host = custom.replace(/^https?:\/\//, "").split("/")[0];
    if (host) {
      patterns.push({
        protocol: "https",
        hostname: host,
        pathname: "/**",
      });
    }
  }
  return patterns;
}

const origin = backendOrigin();

const nextConfig: NextConfig = {
  // Django APPEND_SLASH APIs need trailing slashes; do not 308-strip before rewrite.
  skipTrailingSlashRedirect: true,
  images: {
    // Only needed for local Docker media during `next dev`.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    remotePatterns: mediaRemotePatterns(),
  },
  async rewrites() {
    if (!origin) return [];
    // Trailing-slash rule first so Django APPEND_SLASH POSTs keep the slash.
    return [
      {
        source: "/api/:path*/",
        destination: `${origin}/api/:path*/`,
      },
      {
        source: "/api/:path*",
        destination: `${origin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
