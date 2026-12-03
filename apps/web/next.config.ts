import type { NextConfig } from "next";

const apiProxyUrl = process.env.API_PROXY_URL;

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    if (!apiProxyUrl) return [];
    return [
      "/api/v1/:path*",
      "/swagger-ui/:path*",
      "/v3/api-docs",
      "/v3/api-docs/:path*",
    ].map((source) => ({ source, destination: `${apiProxyUrl}${source}` }));
  },
};

export default nextConfig;
