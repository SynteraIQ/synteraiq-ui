import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // Ignore TypeScript errors during build
    // TODO: LOOK INTO THIS LATER
    ignoreBuildErrors: true,
  },
  env: {
    NEXT_PUBLIC_APP_NAME: "Beezops Website",
    NEXT_PUBLIC_APP_TYPE: "website",
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001",
    NEXT_PUBLIC_ADMIN_URL:
      process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3000",
    NEXT_PUBLIC_WEBSITE_URL:
      process.env.NEXT_PUBLIC_WEBSITE_URL || "http://localhost:3001",
  },
  // Add hydration-friendly settings
  experimental: {
    // This helps with hydration mismatches
    optimizePackageImports: ["lucide-react"],
  },
  // Ensure consistent rendering
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === "production",
  },
};

export default nextConfig;
