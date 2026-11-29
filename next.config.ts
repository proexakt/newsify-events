import type { NextConfig } from "next";
import { TEST_HOSTS } from "./src/config/portals";

const nextConfig: NextConfig = {
  async headers() {
    return [
      ...Object.values(TEST_HOSTS).map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host.replaceAll(".", "\\.") }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
      {
        source: "/api/event-submission/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
  allowedDevOrigins: [
    "events.newsify-nds.de",
    "veranstaltungen-braunschweig.de",
    "veranstaltungen-wolfenbuettel.de",
    "veranstaltungen-helmstedt.de",
    "veranstaltung-wolfsburg.de",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "events.newsify-nds.de",
        port: "",
        pathname: "/wp-content/uploads/**",
        search: "",
      },
    ]
  },
};

export default nextConfig;



