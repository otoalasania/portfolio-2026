import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.20.10.*"],
  async headers() {
    return [
      {
        source: "/profile.webp",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, noimageindex" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
