import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow images from the backend server for evidence screenshots
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/**",
      },
    ],
  },
  // Rewrites to proxy API requests (optional, for same-origin requests)
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.PROCTORING_API_URL || "http://localhost:8002"}/:path*`,
      },
    ];
  },
};

export default nextConfig;
