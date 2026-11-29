import "server-only";

import type {
  CalendarQuery,
  CalendarResponse,
  EventDetail,
  EventsQuery,
  EventsResponse,
  FiltersResponse,
} from "@/types/events";

import type { EventRegionSlug, RegionalPortalSlug } from "@/config/portals";

const API_NAMESPACE = "/wp-json/newsify/v1/event-portal";

const EVENTS_REVALIDATE_SECONDS = 60;
const FILTERS_REVALIDATE_SECONDS = 300;
const DETAIL_REVALIDATE_SECONDS = 300;

type ApiErrorBody = {
  code?: string;
  message?: string;
};

export class EventsApiError extends Error {
  readonly status: number;
  readonly code: string | null;

  constructor(message: string, status: number, code: string | null = null) {
    super(message);

    this.name = "EventsApiError";
    this.status = status;
    this.code = code;
  }
}

function getApiBaseUrl(): string {
  const backendUrl = process.env.NEWSIFY_EVENTS_API_URL?.trim();

  if (!backendUrl) {
    throw new EventsApiError(
      "NEWSIFY_EVENTS_API_URL ist nicht konfiguriert.",
      500,
      "missing_api_url"
    );
  }

  return `${backendUrl.replace(/\/+$/, "")}${API_NAMESPACE}`;
}

function appendString(
  params: URLSearchParams,
  name: string,
  value: string | undefined
): void {
  const normalizedValue = value?.trim();

  if (normalizedValue) {
    params.set(name, normalizedValue);
  }
}

function appendNumber(
  params: URLSearchParams,
  name: string,
  value: number | undefined
): void {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    params.set(name, String(Math.trunc(value)));
  }
}

function resolveRegion(
  requestedRegion: EventRegionSlug | undefined,
  fixedRegion: RegionalPortalSlug | null
): EventRegionSlug | undefined {
  /*
   * Auf einer Regionaldomain gewinnt immer die fest
   * konfigurierte Region.
   *
   * Auf der Hauptdomain kann die Region aus der Suche
   * übernommen werden.
   */
  return fixedRegion ?? requestedRegion;
}

function createEventsSearchParams(
  query: EventsQuery,
  fixedRegion: RegionalPortalSlug | null
): URLSearchParams {
  const params = new URLSearchParams();

  appendNumber(params, "page", query.page);
  appendNumber(params, "per_page", query.perPage);
  appendString(params, "search", query.search);
  appendString(params, "from", query.from);
  appendString(params, "to", query.to);
  appendNumber(params, "location", query.location);
  appendString(params, "country", query.country);
  appendString(params, "state", query.state);
  appendString(params, "town", query.town);
  appendString(params, "category", query.category);
  appendString(params, "tag", query.tag);
  appendString(params, "orderby", query.orderby);
  appendString(params, "order", query.order);

  const region = resolveRegion(query.region, fixedRegion);

  if (region) {
    params.set("region", region);
  }

  return params;
}

async function apiFetch<T>(
  path: string,
  searchParams: URLSearchParams,
  revalidate: number,
  tags: string[]
): Promise<T> {
  const url = new URL(`${getApiBaseUrl()}${path}`);

  searchParams.forEach((value, key) => {
    url.searchParams.set(key, value);
  });

  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },

      next: {
        revalidate,
        tags,
      },
    });
  } catch {
    throw new EventsApiError(
      "Das Veranstaltungs-Backend ist nicht erreichbar.",
      503,
      "backend_unavailable"
    );
  }

  if (!response.ok) {
    let errorBody: ApiErrorBody = {};

    try {
      errorBody = (await response.json()) as ApiErrorBody;
    } catch {
      errorBody = {};
    }

    throw new EventsApiError(
      errorBody.message ??
        `Die API-Anfrage ist fehlgeschlagen (${response.status}).`,
      response.status,
      errorBody.code ?? null
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new EventsApiError(
      "Das Veranstaltungs-Backend hat ungültiges JSON zurückgegeben.",
      502,
      "invalid_api_response"
    );
  }
}

export async function getEvents(
  query: EventsQuery = {},
  fixedRegion: RegionalPortalSlug | null = null
): Promise<EventsResponse> {
  const searchParams = createEventsSearchParams(query, fixedRegion);

  return apiFetch<EventsResponse>(
    "/events",
    searchParams,
    EVENTS_REVALIDATE_SECONDS,
    ["events"]
  );
}

export async function getCalendarEvents(
  query: CalendarQuery,
  fixedRegion: RegionalPortalSlug | null = null
): Promise<CalendarResponse> {
  const searchParams = createEventsSearchParams(query, fixedRegion);

  return apiFetch<CalendarResponse>(
    "/calendar",
    searchParams,
    EVENTS_REVALIDATE_SECONDS,
    ["events", "calendar"]
  );
}

export async function getEventBySlug(slug: string): Promise<EventDetail> {
  const normalizedSlug = slug.trim();

  if (!normalizedSlug) {
    throw new EventsApiError(
      "Es wurde kein Event-Slug angegeben.",
      400,
      "missing_event_slug"
    );
  }

  return apiFetch<EventDetail>(
    `/events/${encodeURIComponent(normalizedSlug)}`,
    new URLSearchParams(),
    DETAIL_REVALIDATE_SECONDS,
    ["events", `event-${normalizedSlug}`]
  );
}

export async function getEventFilters(
  fixedRegion: RegionalPortalSlug | null = null
): Promise<FiltersResponse> {
  const searchParams = new URLSearchParams();

  if (fixedRegion) {
    searchParams.set("region", fixedRegion);
  }

  return apiFetch<FiltersResponse>(
    "/filters",
    searchParams,
    FILTERS_REVALIDATE_SECONDS,
    ["events", "event-filters"]
  );
}

export async function getFormCategories(): Promise<
  FiltersResponse["categories"]
> {
  const response = await apiFetch<Pick<FiltersResponse, "categories">>(
    "/categories",
    new URLSearchParams(),
    FILTERS_REVALIDATE_SECONDS,
    ["events", "event-filters"]
  );

  return response.categories;
}

export function isEventsApiNotFound(error: unknown): boolean {
  return error instanceof EventsApiError && error.status === 404;
}
