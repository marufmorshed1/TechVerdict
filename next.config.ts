import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: "build",
  experimental: {
    cpus: process.platform === "win32" ? 1 : undefined,
  },
  poweredByHeader: false,
  images: {
    remotePatterns: [
      ...[
        "/media/wysiwyg/aspire-14-AI-4_1.jpg",
        "/media/wysiwyg/aspire-14-AI-main-banner_1.jpg",
        "/media/wysiwyg/aspire-14-AI-1_1.jpg",
        "/media/wysiwyg/aspire-14-AI-2_1.jpg",
        "/media/wysiwyg/aspire-14-AI-5_1.jpg",
        "/media/wysiwyg/aspire-14-AI-6_1.jpg",
      ].map((pathname) => ({
        protocol: "https",
        hostname: "static-ecpa.acer.com",
        port: "",
        pathname,
        search: "",
      } as const)),
    ],
  },
};

export default nextConfig;
