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

export default function RootLayout({
  children,
}: RootLayoutProps) {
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

        <link
          rel="stylesheet"
          href="https://use.typekit.net/crq0oqs.css"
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