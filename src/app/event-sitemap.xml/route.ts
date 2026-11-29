import {
  getEventHost,
  getEventUrl,
  MAIN_HOST,
  resolvePortal,
  type PortalConfig,
} from "@/config/portals";
import { getEvents } from "@/lib/eventsApi";
import type { EventSummary } from "@/types/events";

const EVENTS_PER_PAGE = 48;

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

async function getAllEvents(portal: PortalConfig): Promise<EventSummary[]> {
  const firstPage = await getEvents(
    {
      page: 1,
      perPage: EVENTS_PER_PAGE,
      orderby: "date",
      order: "asc",
    },
    portal.region
  );

  const totalPages = firstPage.pagination.total_pages;

  if (totalPages <= 1) {
    return firstPage.items;
  }

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      getEvents(
        {
          page: index + 2,
          perPage: EVENTS_PER_PAGE,
          orderby: "date",
          order: "asc",
        },
        portal.region
      )
    )
  );

  return [
    ...firstPage.items,
    ...remainingPages.flatMap((response) => response.items),
  ];
}

function belongsToPortal(event: EventSummary, portal: PortalConfig): boolean {
  /*
   * Regionaldomain:
   * ausschließlich Events dieser Region.
   */
  if (portal.region) {
    return event.region === portal.region;
  }

  /*
   * Hauptdomain:
   * nur Events ohne eigene Regionaldomain.
   *
   * Das sind aktuell:
   * - keine Region
   * - Börde
   * - Sonstige
   */
  return getEventHost(event.region) === MAIN_HOST;
}

function removeDuplicates(events: EventSummary[]): EventSummary[] {
  const uniqueEvents = new Map<string, EventSummary>();

  for (const event of events) {
    if (!uniqueEvents.has(event.slug)) {
      uniqueEvents.set(event.slug, event);
    }
  }

  return Array.from(uniqueEvents.values());
}

function createEventEntry(event: EventSummary): string {
  const eventUrl = getEventUrl(event.slug, event.region);

  const imageXml = event.image
    ? `
      <image:image>
        <image:loc>${escapeXml(event.image.url)}</image:loc>
        <image:title>${escapeXml(event.image.alt || event.title)}</image:title>
      </image:image>`
    : "";

  return `
    <url>
      <loc>${escapeXml(eventUrl)}</loc>
      <changefreq>weekly</changefreq>
      <priority>0.8</priority>${imageXml}
    </url>`;
}

export async function GET(request: Request): Promise<Response> {
  const portal = getRequestPortal(request);

  let eventEntries = "";

  try {
    const allEvents = await getAllEvents(portal);

    const events = removeDuplicates(
      allEvents.filter((event) => belongsToPortal(event, portal))
    );

    eventEntries = events.map((event) => createEventEntry(event)).join("");
  } catch {
    eventEntries = "";
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset
    xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
    xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
  >${eventEntries}
  </urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control":
        "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
