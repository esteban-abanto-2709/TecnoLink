import type { NextConfig } from "next";

const apiProxyUrl = process.env.API_PROXY_URL;

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return apiProxyUrl
      ? [{ source: "/api/v1/:path*", destination: `${apiProxyUrl}/api/v1/:path*` }]
      : [];
  },
};

export default nextConfig;
