import type { NextConfig } from "next";

const wordpressUrl = process.env.NEXT_PUBLIC_WORDPRESS_URL;

if (!wordpressUrl) {
  throw new Error(
    "Die Umgebungsvariable NEXT_PUBLIC_WORDPRESS_URL ist nicht gesetzt."
  );
}

const wordpressOrigin = new URL(wordpressUrl);

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  // Next.js braucht unsafe-inline für das Hydration-Skript
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cloud.ccm19.de https://stats.proexakt.de https://www.google-analytics.com https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline' 'unsafe-eval' https://use.typekit.net https://p.typekit.net/ https://cloud.ccm19.de/",
  `img-src 'self' 'unsafe-eval' data: blob: https://${wordpressOrigin.host} https://www.google-analytics.com https://www.googletagmanager.com https://events.newsify-nds.de https://newsify-nds.de https://www.newsify-nds.de https://p.typekit.net https://stats.proexakt.de  https://cloud.ccm19.de/`,
  "font-src 'self' 'unsafe-eval' data: https://use.typekit.net https://p.typekit.net",
  `connect-src 'self' 'unsafe-eval' https://cloud.ccm19.de https://www.google-analytics.com https://www.googletagmanager.com https://${wordpressOrigin.host} https://stats.proexakt.de`,
  "worker-src 'self' 'unsafe-eval' blob:",
  "object-src 'none'",
  "frame-src 'self' 'unsafe-eval' https://auskunft.vrb-online.de https://www.wetter.de https://*.youtube.com https://*.youtube-nocookie.com",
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