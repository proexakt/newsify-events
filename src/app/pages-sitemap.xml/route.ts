import { resolvePortal, type PortalConfig } from "@/config/portals";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getRequestPortal(request: Request): PortalConfig {
  const forwardedHost = request.headers.get("x-forwarded-host");

  const host = forwardedHost ?? request.headers.get("host");

  return resolvePortal(host);
}

export async function GET(request: Request): Promise<Response> {
  const portal = getRequestPortal(request);

  /*
   * Aktuell besitzt das Projekt neben den dynamischen
   * Eventseiten nur die jeweilige Startseite.
   *
   * Weitere statische Seiten werden später hier ergänzt.
   */
  const pages = [
    {
      url: portal.url,
      changeFrequency: "daily",
      priority: "1.0",
    },
  ];

  const entries = pages
    .map(
      (page) => `
    <url>
      <loc>${escapeXml(page.url)}</loc>
      <changefreq>${page.changeFrequency}</changefreq>
      <priority>${page.priority}</priority>
    </url>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}
  </urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control":
        "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
