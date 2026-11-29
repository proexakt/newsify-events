import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BackButton } from "@/components/ui/BackButton";
import { EventDetailOverview } from "@/components/events/EventDetailOverview";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { SiteHeader } from "@/components/header/SiteHeader";
import { getEventHost, getEventPath, getEventUrl, isTestHost, normalizeHost, TEST_HOSTS } from "@/config/portals";
import { EventsApiError, getEventBySlug } from "@/lib/eventsApi";
import { getPortal, getRequestHost } from "@/lib/getPortal";

import styles from "./page.module.css";

type EventDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function isLocalHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

function createDescription(excerpt: string, title: string): string {
  const normalizedExcerpt = excerpt
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalizedExcerpt) {
    return title.trim();
  }

  if (normalizedExcerpt.length <= 160) {
    return normalizedExcerpt;
  }

  return `${normalizedExcerpt.slice(0, 157).trimEnd()}…`;
}

async function loadEvent(slug: string) {
  try {
    return await getEventBySlug(slug);
  } catch (error) {
    if (error instanceof EventsApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }
}

function createEventJsonLd(event: Awaited<ReturnType<typeof getEventBySlug>>) {
  const eventUrl = getEventUrl(event.slug, event.region);

  const description = createDescription(event.excerpt, event.title);

  const location = event.location
    ? {
        "@type": "Place",
        name: event.location.name,

        address: {
          "@type": "PostalAddress",
          streetAddress: event.location.address || undefined,
          postalCode: event.location.postcode || undefined,
          addressLocality: event.location.town || undefined,
          addressRegion: event.location.state || undefined,
          addressCountry: event.location.country || "DE",
        },

        ...(event.location.coordinates.latitude !== null &&
        event.location.coordinates.longitude !== null
          ? {
              geo: {
                "@type": "GeoCoordinates",
                latitude: event.location.coordinates.latitude,
                longitude: event.location.coordinates.longitude,
              },
            }
          : {}),
      }
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": `${eventUrl}#event`,
    name: event.title,
    description,
    url: eventUrl,
    startDate: event.date.start,
    endDate: event.date.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: event.image ? [event.image.url] : undefined,
    location,
  };
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await loadEvent(slug);

  const canonicalUrl = getEventUrl(event.slug, event.region);

  const description = createDescription(event.excerpt, event.title);

  const openGraphImages = event.image
    ? [
        {
          url: event.image.url,
          width: event.image.width ?? undefined,
          height: event.image.height ?? undefined,
          alt: event.image.alt || event.title,
        },
      ]
    : undefined;

  return {
    title: event.title,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "article",
      locale: "de_DE",
      url: canonicalUrl,
      title: event.title,
      description,
      publishedTime: event.published_at,
      modifiedTime: event.modified_at,
      images: openGraphImages,
    },

    twitter: {
      card: event.image ? "summary_large_image" : "summary",
      title: event.title,
      description,
      images: event.image ? [event.image.url] : undefined,
    },
  };
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { slug } = await params;

  const [event, portal, requestHost] = await Promise.all([
    loadEvent(slug),
    getPortal(),
    getRequestHost(),
  ]);

  const normalizedRequestHost = normalizeHost(requestHost);

  const productionHost = getEventHost(event.region);
  const expectedHost = isTestHost(normalizedRequestHost)
    ? TEST_HOSTS[productionHost as keyof typeof TEST_HOSTS]
    : productionHost;

  const localRequest = isLocalHost(normalizedRequestHost);

  if (!localRequest) {
    /*
     * Auf der Hauptdomain werden regionale Events
     * zur jeweils zuständigen Regionaldomain geleitet.
     */
    if (portal.isMain && expectedHost !== portal.host) {
      redirect(`https://${expectedHost}${getEventPath(event.slug)}`);
    }

    /*
     * Eine Regionaldomain darf ausschließlich Events
     * ihrer eigenen Region anzeigen.
     */
    if (!portal.isMain && event.region !== portal.region) {
      notFound();
    }
  }

  const eventJsonLd = createEventJsonLd(event);

  return (
    <>
      <SiteHeader />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <BackButton className={styles.back} />

        <h1 className={styles.title}>{event.title}</h1>

        <EventDetailOverview event={event} />

        {event.content.rendered.trim() ? (
          <section
            className={styles.content}
            aria-label="Veranstaltungsbeschreibung"
            dangerouslySetInnerHTML={{
              __html: event.content.rendered,
            }}
          />
        ) : null}
      </main>

      <SiteFooter />
    </>
  );
}
