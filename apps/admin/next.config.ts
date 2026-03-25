import type { NextConfig } from "next";
import { config } from "dotenv";
import { resolve } from "path";

// Load environment variables from monorepo root
config({ path: resolve(__dirname, "../../.env") });

const nextConfig: NextConfig = {
  // Allow build to proceed with ESLint warnings (not errors)
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint warnings.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors. Only use this temporarily.
    // TODO: Fix remaining TypeScript errors and set this back to false
    ignoreBuildErrors: true,
  },
  // this is to enable https locally, leave it commented
  // async rewrites() {
  //   return [
  //     {
  //       source: "/api/:path*",
  //       destination: "http://localhost:8000/api/:path*", // FastAPI in WSL
  //     },
  //   ];
  // },
  env: {
    NEXT_PUBLIC_APP_NAME: "SynteraIQ Admin",
    NEXT_PUBLIC_APP_TYPE: "admin",
  },
  // Add hydration-friendly settings
  experimental: {
    // This helps with hydration mismatches
    optimizePackageImports: ["lucide-react", "@radix-ui/react-icons"],
    // Enable turbopack optimizations
    turbo: {
      // Optimize module resolution
      resolveAlias: {
        // Optimize internal imports
        '@': './apps/admin',
      },
    },
  },

  // Ensure consistent rendering
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === "production",
  },
  // Performance optimizations for development
  ...(process.env.NODE_ENV === 'development' && {
    // Enable faster refresh
    reactStrictMode: true,
    // Optimize webpack for dev
    webpack: (config, { isServer }) => {
      // Optimize module resolution
      config.resolve.symlinks = false;

      // Improve build performance
      if (!isServer) {
        config.optimization = {
          ...config.optimization,
          moduleIds: 'deterministic',
        };
      }

      return config;
    },
  }),

  async redirects() {
    return [
      {
        source: "/:slug/knowledge/ask",
        destination: "/:slug/knowledge/ask-v2",
        permanent: false,
      },
      {
        source: "/:slug/knowledge/ask-all",
        destination: "/:slug/knowledge/ask-v2",
        permanent: false,
      },
      {
        source: "/:slug/knowledge/ask-segs",
        destination: "/:slug/knowledge/ask-v2",
        permanent: false,
      },
      {
        source: "/:slug/knowledge/ask/:documentId",
        destination: "/:slug/knowledge/ask-v2?documentId=:documentId",
        permanent: false,
      },
      {
        source: "/:slug/workspaces/:workspace/knowledge/ask",
        destination: "/:slug/workspaces/:workspace/knowledge/ask-v2",
        permanent: false,
      },
      {
        source: "/:slug/workspaces/:workspace/knowledge/ask-all",
        destination: "/:slug/workspaces/:workspace/knowledge/ask-v2",
        permanent: false,
      },
      {
        source: "/:slug/workspaces/:workspace/knowledge/ask-segs",
        destination: "/:slug/workspaces/:workspace/knowledge/ask-v2",
        permanent: false,
      },
      {
        source: "/:slug/workspaces/:workspace/knowledge/ask/:documentId",
        destination: "/:slug/workspaces/:workspace/knowledge/ask-v2?documentId=:documentId",
        permanent: false,
      },
      {
        source: "/:slug/knowledge/manuals",
        destination: "/:slug/knowledge/documents-library",
        permanent: false,
      },
      {
        source: "/:slug/knowledge/sop-libraries",
        destination: "/:slug/knowledge/documents-library",
        permanent: false,
      },
      {
        source: "/:slug/knowledge/recommend",
        destination: "/:slug/knowledge",
        permanent: false,
      },
      {
        source: "/:slug/knowledge/assure",
        destination: "/:slug/knowledge",
        permanent: false,
      },
      {
        source: "/:slug/workspaces/:workspace/knowledge/manuals",
        destination: "/:slug/workspaces/:workspace/knowledge/documents-library",
        permanent: false,
      },
      {
        source: "/:slug/workspaces/:workspace/knowledge/sop-libraries",
        destination: "/:slug/workspaces/:workspace/knowledge/documents-library",
        permanent: false,
      },
      {
        source: "/:slug/workspaces/:workspace/knowledge/recommend",
        destination: "/:slug/workspaces/:workspace/knowledge",
        permanent: false,
      },
      {
        source: "/:slug/workspaces/:workspace/knowledge/assure",
        destination: "/:slug/workspaces/:workspace/knowledge",
        permanent: false,
      },
    ];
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
