import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
    // Leave room for KYB files and multipart headers before the action runs.
    proxyClientMaxBodySize: "16mb",
    serverActions: {
      // KYB uploads three files of up to 5 MB each in one request, plus
      // multipart metadata.
      bodySizeLimit: "16mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
