import type { NextConfig } from "next";

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: https://events.newsify-nds.de https://www.newsify-nds.de https://p.typekit.net`,
  "font-src 'self' data: https://p.typekit.net",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-src 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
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
    ],
  },
};

export default nextConfig;