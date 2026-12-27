import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Camera inference and assets stay on this origin, including after client navigation.
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'Content-Security-Policy', value: "connect-src 'self';" }] }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
