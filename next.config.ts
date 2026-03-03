import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['mongoose', 'mongodb', 'bcryptjs', 'jsonwebtoken'],
};

export default nextConfig;
