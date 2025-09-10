import type { NextConfig } from "next";
import { config } from "dotenv";
import { resolve } from "path";

// Load environment variables from monorepo root
config({ path: resolve(__dirname, "../../.env") });

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_NAME: "SynteraIQ Admin",
    NEXT_PUBLIC_APP_TYPE: "admin",
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_ADMIN_URL:
      process.env.NEXT_PUBLIC_ADMIN_URL,
    NEXT_PUBLIC_WEBSITE_URL:
      process.env.NEXT_PUBLIC_WEBSITE_URL,
  },
  // Configure webpack to exclude canvas for react-pdf
  webpack: (config: any, { isServer }: any) => {
    // Add alias to resolve canvas as false for client builds
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
      encoding: false,
    };
    
    // For server builds, externalize canvas
    if (isServer) {
      config.externals = [...(config.externals || []), 'canvas'];
    }
    
    return config;
  },
  // Add hydration-friendly settings
  experimental: {
    // This helps with hydration mismatches
    optimizePackageImports: ["lucide-react"],
  },
  devIndicators: false,
  // Ensure consistent rendering
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === "production",
  },
  // CSP headers should be configured at the infrastructure level (DigitalOcean, Nginx, CDN)
  // rather than in application code for better security and environment-specific configuration
  // Commenting out hardcoded CSP headers
  /*
  async headers() {
    const isDevelopment = process.env.NODE_ENV === 'development';

    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: isDevelopment
              ? "connect-src 'self' * http://localhost:* https://localhost:* http://staging-api.beezops.ai https://staging-api.beezops.ai http://temporal.beezops.ai https://temporal.beezops.ai;"
              : "upgrade-insecure-requests; connect-src 'self' http://staging-api.beezops.ai https://staging-api.beezops.ai http://temporal.beezops.ai https://temporal.beezops.ai;",
          },
        ],
      },
    ];
  },
  */
};

export default nextConfig;
