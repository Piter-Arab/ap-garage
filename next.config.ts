import os from "node:os";
import type { NextConfig } from "next";

const hostname = os.hostname();
const localDevOrigins =
  process.env.NODE_ENV === "development"
    ? [
        hostname,
        `${hostname}.local`,
        ...Object.values(os.networkInterfaces())
          .flat()
          .filter((iface): iface is os.NetworkInterfaceInfo =>
            Boolean(iface && iface.family === "IPv4" && !iface.internal),
          )
          .map((iface) => iface.address),
      ]
    : [];

const nextConfig: NextConfig = {
  allowedDevOrigins: localDevOrigins,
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
