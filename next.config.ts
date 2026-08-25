import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow server-side env vars to be read at build time
  env: {
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000",
  },
};

export default nextConfig;
