import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {},
  async rewrites() {
    return [];
  },
};

export default nextConfig;