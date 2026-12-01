import type { NextConfig } from "next";

const supabase = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null;

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 2678400,
    // Only for a Supabase stack running on this machine.
    dangerouslyAllowLocalIP: ["localhost", "127.0.0.1"].includes(supabase?.hostname ?? ""),
    qualities: [75],
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      ...(supabase
        ? [{ protocol: supabase.protocol.replace(":", "") as "http" | "https", hostname: supabase.hostname, port: supabase.port, pathname: "/storage/v1/object/public/**" }]
        : []),
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "9mb" },
    proxyClientMaxBodySize: "9mb",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
