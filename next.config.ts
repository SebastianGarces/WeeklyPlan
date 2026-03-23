import type { NextConfig } from "next";

const isRemote = process.env.INTEGRATION_MODE === "remote";

const nextConfig: NextConfig = {
  basePath: process.env.MODULE_BASE_PATH || "",
  experimental: {
    prerenderEarlyExit: false,
  },
  ...(isRemote
    ? {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                { key: "X-Frame-Options", value: "ALLOWALL" },
                {
                  key: "Content-Security-Policy",
                  value: `frame-ancestors ${process.env.PA_HOST_ORIGIN || "*"}`,
                },
                {
                  key: "Access-Control-Allow-Origin",
                  value: process.env.PA_HOST_ORIGIN || "*",
                },
              ],
            },
          ];
        },
      }
    : {}),
};

export default nextConfig;
