import type { Metadata } from "next";
import { EventResults } from "@/components/events/EventResults";
import {
  EventSearchForm,
  type EventSearchValues,
} from "@/components/events/EventSearchForm";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { SiteHeader } from "@/components/header/SiteHeader";
import { Pagination } from "@/components/ui/Pagination";
import { type EventRegionSlug } from "@/config/portals";
import { getPortal } from "@/lib/getPortal";
import styles from "./page.module.css";
import { SubmitEventButton } from "@/components/events/SubmitEventButton";
import { BrandText } from "@/components/ui/BrandText";
import { HomeSection } from "@/components/ui/HomeSection";
import Image from "next/image";
import pageImage from "../../public/images/veranstaktungen_01-scaled-1.webp";
import { EventCalendar } from "@/components/events/EventCalendar";
import { getCalendarEvents, getEventFilters, getEvents } from "@/lib/eventsApi";
import type { CalendarQuery, EventsQuery } from "@/types/events";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type HomePageProps = {
  searchParams: SearchParams;
};

const VALID_REGIONS = new Set<EventRegionSlug>([
  "braunschweig",
  "wolfenbuettel",
  "helmstedt",
  "wolfsburg",
  "boerde",
  "sonstige",
]);

function getStringParam(params: Awaited<SearchParams>, name: string): string {
  const value = params[name];

  return typeof value === "string" ? value.trim() : "";
}

function getPositiveInteger(value: string, fallback: number): number {
  const parsedValue = Number.parseInt(value, 10);

  return Number.isInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : fallback;
}

function getRegion(value: string): EventRegionSlug | undefined {
  return VALID_REGIONS.has(value as EventRegionSlug)
    ? (value as EventRegionSlug)
    : undefined;
}

function getOrderBy(value: string): "date" | "title" {
  return value === "title" ? "title" : "date";
}

function getOrder(value: string): "asc" | "desc" {
  return value === "desc" ? "desc" : "asc";
}

type EventView = "grid" | "calendar";

function getView(value: string): EventView {
  return value === "calendar" ? "calendar" : "grid";
}

function getCurrentMonth(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;

  const month = parts.find((part) => part.type === "month")?.value;

  return `${year}-${month}`;
}

function getMonth(value: string): string {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return getCurrentMonth();
  }

  return value;
}

function addUtcDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getCalendarRange(month: string): {
  from: string;
  to: string;
} {
  const monthStart = new Date(`${month}-01T00:00:00.000Z`);

  const weekday = monthStart.getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;

  const calendarStart = addUtcDays(monthStart, -daysSinceMonday);

  const calendarEnd = addUtcDays(calendarStart, 41);

  return {
    from: formatDateKey(calendarStart),
    to: formatDateKey(calendarEnd),
  };
}

function shiftMonth(month: string, difference: number): string {
  const date = new Date(`${month}-01T00:00:00.000Z`);

  date.setUTCMonth(date.getUTCMonth() + difference);

  return date.toISOString().slice(0, 7);
}

function laterDate(first: string, second: string): string {
  if (!first) {
    return second;
  }

  return first > second ? first : second;
}

function earlierDate(first: string, second: string): string {
  if (!first) {
    return second;
  }

  return first < second ? first : second;
}

function createCalendarHref(
  params: Awaited<SearchParams>,
  month: string
): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (
      key !== "seite" &&
      key !== "view" &&
      key !== "month" &&
      typeof value === "string" &&
      value.trim() !== ""
    ) {
      query.set(key, value);
    }
  }

  query.set("view", "calendar");
  query.set("month", month);

  return `/?${query.toString()}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();

  return {
    title: {
      absolute: portal.title,
    },

    description: portal.description,

    alternates: {
      canonical: portal.url,
    },

    openGraph: {
      type: "website",
      locale: "de_DE",
      url: portal.url,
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

export default async function Home({ searchParams }: HomePageProps) {
  const portal = await getPortal();
  const params = await searchParams;
  const view = getView(getStringParam(params, "view"));
  const month = getMonth(getStringParam(params, "month"));
  const calendarRange = getCalendarRange(month);
  const page = getPositiveInteger(getStringParam(params, "seite"), 1);
  const location = getPositiveInteger(getStringParam(params, "location"), 0);

  const selectedRegion = portal.isMain
    ? getRegion(getStringParam(params, "region"))
    : undefined;

  const values: EventSearchValues = {
    search: getStringParam(params, "search"),
    from: getStringParam(params, "from"),
    to: getStringParam(params, "to"),
    location,
    country: getStringParam(params, "country"),
    region: selectedRegion,
    state: getStringParam(params, "state"),
    town: getStringParam(params, "town"),
    category: getStringParam(params, "category"),
    tag: getStringParam(params, "tag"),
    orderby: getOrderBy(getStringParam(params, "orderby")),
    order: getOrder(getStringParam(params, "order")),
  };

  const eventsQuery: EventsQuery = {
    ...values,
    page,
    perPage: 12,
  };

  const calendarFrom = laterDate(values.from ?? "", calendarRange.from);

  const calendarTo = earlierDate(values.to ?? "", calendarRange.to);

  const calendarQuery: CalendarQuery = {
    ...values,
    from: calendarFrom,
    to: calendarTo,
  };

  const [filterOptions, eventsResponse, calendarResponse] = await Promise.all([
    getEventFilters(portal.region),

    view === "grid"
      ? getEvents(eventsQuery, portal.region)
      : Promise.resolve(null),

    view === "calendar"
      ? getCalendarEvents(calendarQuery, portal.region)
      : Promise.resolve(null),
  ]);

  const previousMonthHref = createCalendarHref(params, shiftMonth(month, -1));

  const nextMonthHref = createCalendarHref(params, shiftMonth(month, 1));

  const todayHref = createCalendarHref(params, getCurrentMonth());

  const paginationParameters: Record<string, string> = {};

  for (const [key, value] of Object.entries(params)) {
    if (key !== "seite" && typeof value === "string" && value.trim() !== "") {
      paginationParameters[key] = value;
    }
  }

  return (
    <>
      <SiteHeader />
      <Image
        src={pageImage}
        alt=""
        loading="eager"
        fetchPriority="high"
        sizes="100vw"
        className={styles.pageImage}
      />
      <main id="main-content" className={styles.main} tabIndex={-1}>
        <HomeSection
          className={styles.introSection}
          headingLevel="h1"
          titleIcon="/images/branding/icons/Icons_Newsify_Veranstaltung.svg"
          headingAction={<SubmitEventButton />}
          title={
            <>
              Veranstaltungen{" "}
              <span className={styles.titleSuffix}><BrandText text={portal.headingSuffix} /></span>
            </>
          }
        >
          <p className={styles.introText}><BrandText text={portal.description} /></p>
        </HomeSection>

        <EventSearchForm
          filters={filterOptions}
          values={values}
          showRegion={portal.isMain}
          currentView={view}
          currentMonth={month}
        />

        {view === "grid" && eventsResponse ? (
          <section
            className={styles.results}
            aria-labelledby="event-results-title"
          >
            <div className={styles.resultsHeading}>
              <h2 id="event-results-title" tabIndex={-1}>
                Veranstaltungen
              </h2>

              <p aria-live="polite">
                {eventsResponse.pagination.total_items} Veranstaltungen gefunden
              </p>
            </div>

            <EventResults events={eventsResponse.items} />

            <div className={styles.pagination}>
              <Pagination
                aktuelleSeite={eventsResponse.pagination.page}
                gesamtseiten={eventsResponse.pagination.total_pages}
                basisPfad="/"
                parameter={paginationParameters}
              />
            </div>
          </section>
        ) : null}

        {view === "calendar" && calendarResponse ? (
          <EventCalendar
            events={calendarResponse.items}
            month={month}
            previousMonthHref={previousMonthHref}
            nextMonthHref={nextMonthHref}
            todayHref={todayHref}
          />
        ) : null}
      </main>

      <SiteFooter />
    </>
  );
}
