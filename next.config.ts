import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  serverExternalPackages: ["nodemailer"],
  experimental: {
    optimizePackageImports: [],
  },
};

export default nextConfig;
