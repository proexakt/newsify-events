import type { MetadataRoute } from "next";

import { getPortal } from "@/lib/getPortal";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const portal = await getPortal();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/wp-admin/", "/wp-json/"],
    },

    sitemap: `${portal.url}/sitemap.xml`,
    host: portal.url,
  };
}
