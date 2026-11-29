import type { EventRegionSlug } from "@/config/portals";

export type EventImage = {
  id: number | null;
  url: string;
  width: number | null;
  height: number | null;
  alt: string;
  source: "event" | "category";
};

export type EventDate = {
  start: string;
  end: string;
  all_day: boolean;
  timezone: string;
};

export type EventCoordinates = {
  latitude: number | null;
  longitude: number | null;
};

export type EventLocation = {
  id: number;
  name: string;
  address: string;
  town: string;
  postcode: string;
  state?: string;
  country?: string;
  coordinates: EventCoordinates;
};

export type CalendarLocation = {
  id: number;
  name: string;
  town: string;
};

export type EventTerm = {
  id: number;
  parent: number;
  slug: string;
  name: string;
};

export type PrimaryEventCategory = EventTerm & {
  color: string | null;
  image_inherited_from: number | null;
  color_inherited_from: number | null;
};

export type EventSummary = {
  id: number;
  post_id: number;
  slug: string;
  title: string;
  excerpt: string;
  region: EventRegionSlug | null;
  date: EventDate;
  image: EventImage | null;
  location: EventLocation | null;
  category: PrimaryEventCategory | null;
  categories: EventTerm[];
  tags: EventTerm[];
};

export type EventDetail = EventSummary & {
  content: {
    rendered: string;
  };
  published_at: string;
  modified_at: string;
};

export type CalendarEvent = {
  id: number;
  slug: string;
  title: string;
  region: EventRegionSlug | null;
  date: EventDate;
  location: CalendarLocation | null;
  category: PrimaryEventCategory | null;
};

export type EventFilters = {
  search: string | null;
  from: string | null;
  to: string | null;
  location: number | null;
  country: string | null;
  region: EventRegionSlug | null;
  state: string | null;
  town: string | null;
  category: string | null;
  tag: string | null;
  orderby: "date" | "title";
  order: "asc" | "desc";
};

export type Pagination = {
  page: number;
  per_page: number;
  total_items: number;
  total_pages: number;
};

export type EventsResponse = {
  items: EventSummary[];
  pagination: Pagination;
  filters: EventFilters;
};

export type CalendarResponse = {
  items: CalendarEvent[];

  range: {
    from: string;
    to: string;
  };

  filters: EventFilters;
  total_items: number;
};

export type FilterLocation = {
  id: number;
  name: string;
  town: string;
};

export type RegionFilter = {
  slug: EventRegionSlug;
  label: string;
};

export type CategoryFilter = {
  id: number;
  parent: number;
  slug: string;
  name: string;
  count: number;
  color: string | null;
  image: EventImage | null;
  children: CategoryFilter[];
};

export type TagFilter = {
  id: number;
  slug: string;
  name: string;
  count: number;
};

export type SortingFilter = {
  orderby: "date" | "title";
  order: "asc" | "desc";
  label: string;
};

export type FiltersResponse = {
  active_region: EventRegionSlug | null;
  regions: RegionFilter[];
  locations: FilterLocation[];
  countries: string[];
  states: string[];
  towns: string[];
  categories: CategoryFilter[];
  tags: TagFilter[];
  sorting: SortingFilter[];
};

export type EventsQuery = {
  page?: number;
  perPage?: number;
  search?: string;
  from?: string;
  to?: string;
  location?: number;
  country?: string;
  region?: EventRegionSlug;
  state?: string;
  town?: string;
  category?: string;
  tag?: string;
  orderby?: "date" | "title";
  order?: "asc" | "desc";
};

export type CalendarQuery = Omit<EventsQuery, "page" | "perPage"> & {
  from: string;
  to: string;
};
