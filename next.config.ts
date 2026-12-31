import type { NextConfig } from "next";

// Static export for Cloudflare Workers static assets; headers and redirects live in public/_headers and public/_redirects.
const config: NextConfig = {
  output: "export",
  poweredByHeader: false,
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
};

export default config;
