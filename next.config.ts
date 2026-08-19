import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: buildSecurityHeaders({
          productionHttps: process.env.VERCEL_ENV === "production",
          supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
          allowUnsafeEval: process.env.NODE_ENV !== "production",
        }),
      },
    ];
  },
};

export default nextConfig;
