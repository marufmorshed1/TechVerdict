import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: "build",
  experimental: {
    cpus: process.platform === "win32" ? 1 : undefined,
  },
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "static-ecpa.acer.com",
        port: "",
        pathname: "/media/wysiwyg/aspire-14-AI-4_1.jpg",
        search: "",
      },
    ],
  },
};

export default nextConfig;
