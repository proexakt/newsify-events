import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";

import { getPortal } from "@/lib/getPortal";

import "./globals.css";

const blockD = localFont({
  src: "./fonts/Block-D-Regular.woff2",
  variable: "--font-block-d",
  weight: "400",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();

  return {
    metadataBase: new URL(portal.url),

    applicationName: portal.name,

    title: {
      default: portal.title,
      template: `%s | ${portal.name}`,
    },

    description: portal.description,

    robots: {
      index: true,
      follow: true,

      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      type: "website",
      locale: "de_DE",
      siteName: portal.name,
      title: portal.title,
      description: portal.description,
    },

    twitter: {
      card: "summary_large_image",
      title: portal.title,
      description: portal.description,
    },
  };
}

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="de" className={blockD.variable}>
      <head>
        <link
          rel="preconnect"
          href="https://use.typekit.net"
          crossOrigin="anonymous"
        />

        <link
          rel="preconnect"
          href="https://p.typekit.net"
          crossOrigin="anonymous"
        />

        <link rel="stylesheet" href="https://use.typekit.net/crq0oqs.css" />

        <script async
          src="https://cloud.ccm19.de/app.js?apiKey=b72d3697ef19eeb57d294f998329b353a4b8f677ea7d6937&amp;domain=6a92c10900fff96156071212"
        ></script>

        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `
              var _paq = window._paq = window._paq || [];
              _paq.push(['setSiteId', '5']);
              _paq.push(['setTrackerUrl', 'https://stats.proexakt.de/matomo/matomo.php']);
              _paq.push(['enableLinkTracking']);
              _paq.push(['trackPageView']);
              (function() {
                var u = 'https://stats.proexakt.de/matomo/';
                var d = document, g = d.createElement('script'), s = d.getElementsByTagName('script')[0];
                g.async = true; g.src = u + 'matomo.js'; s.parentNode.insertBefore(g, s);
              })();
            `,
          }}
          data-ccm-loader-group="matomo"
        />

        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=GTM-TTJVTXCQ"
          data-ccm-loader-group="google-analytics"
        />
        <script
          data-ccm-loader-group="google-analytics"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
      </head>

      <body>
        <a className="skipLink" href="#main-content">
          Zum Hauptinhalt springen
        </a>

        {children}
      </body>
    </html>
  );
}
