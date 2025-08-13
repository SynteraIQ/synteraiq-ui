import type { NextConfig } from "next";
import { config } from "dotenv";
import { resolve } from "path";

// Load environment variables from monorepo root
config({ path: resolve(__dirname, "../../.env") });

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_NAME: "Beezops Admin",
    NEXT_PUBLIC_APP_TYPE: "admin",
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_ADMIN_URL:
      process.env.NEXT_PUBLIC_ADMIN_URL,
    NEXT_PUBLIC_WEBSITE_URL:
      process.env.NEXT_PUBLIC_WEBSITE_URL,
  },
  // Transpile packages from monorepo
  transpilePackages: ["@synteraiq/design-system"],
  // Add hydration-friendly settings
  experimental: {
    // This helps with hydration mismatches
    optimizePackageImports: ["lucide-react", "@radix-ui/react-popover", "@radix-ui/react-scroll-area"],
  },
  // Ensure consistent rendering
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === "production",
  },
  // Add headers to allow mixed content for the backend
  async headers() {
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: isDevelopment 
              ? "connect-src 'self' http://localhost:* https://localhost:* http://temporal.beezops.ai https://temporal.beezops.ai;"
              : "upgrade-insecure-requests; connect-src 'self' http://temporal.beezops.ai https://temporal.beezops.ai;",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
