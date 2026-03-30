import type { NextConfig } from "next";

const isRemote = process.env.INTEGRATION_MODE === "remote";

const nextConfig: NextConfig = {
  output: "standalone",
  basePath: process.env.MODULE_BASE_PATH || "",
  experimental: {
    prerenderEarlyExit: false,
  },
  env: {
    NEXT_PUBLIC_INTEGRATION_MODE: process.env.INTEGRATION_MODE || "standalone",
    NEXT_PUBLIC_PA_HOST_ORIGIN: process.env.PA_HOST_ORIGIN || "",
    NEXT_PUBLIC_MODULE_BASE_PATH: process.env.MODULE_BASE_PATH || "",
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
                {
                  key: "Access-Control-Allow-Headers",
                  value: "Content-Type, X-PA-Auth-Token",
                },
                {
                  key: "Access-Control-Allow-Credentials",
                  value: "true",
                },
              ],
            },
          ];
        },
      }
    : {}),
};

export default nextConfig;
