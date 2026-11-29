import { PORTALS, resolvePortal, type PortalConfig } from "@/config/portals";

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

function getSitemapUrls(portal: PortalConfig): string[] {
  /*
   * Auf einer Regionaldomain werden nur die eigene
   * Seiten- und Event-Sitemap ausgegeben.
   */
  if (!portal.isMain) {
    return [
      `${portal.url}/pages-sitemap.xml`,
      `${portal.url}/event-sitemap.xml`,
    ];
  }

  /*
   * Die Hauptdomain verweist auf:
   *
   * - ihre allgemeinen Seiten,
   * - ihre nicht regional zugeordneten Events,
   * - alle Event-Sitemaps der Regionaldomains.
   */
  const regionalEventSitemaps = Object.values(PORTALS)
    .filter((configuredPortal) => !configuredPortal.isMain)
    .map((configuredPortal) => `${configuredPortal.url}/event-sitemap.xml`);

  return [
    `${portal.url}/pages-sitemap.xml`,
    `${portal.url}/event-sitemap.xml`,
    ...regionalEventSitemaps,
  ];
}

export async function GET(request: Request): Promise<Response> {
  const portal = getRequestPortal(request);
  const sitemapUrls = getSitemapUrls(portal);

  const entries = sitemapUrls
    .map(
      (url) => `
    <sitemap>
      <loc>${escapeXml(url)}</loc>
    </sitemap>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}
  </sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control":
        "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
