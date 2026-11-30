import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: "build",
  experimental: {
    cpus: process.platform === "win32" ? 1 : undefined,
  },
  poweredByHeader: false,
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
