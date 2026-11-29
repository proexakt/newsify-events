export type EventRegionSlug =
  | "braunschweig"
  | "wolfenbuettel"
  | "helmstedt"
  | "wolfsburg"
  | "boerde"
  | "sonstige";

export type RegionalPortalSlug =
  | "braunschweig"
  | "wolfenbuettel"
  | "helmstedt"
  | "wolfsburg";

export type PortalConfig = {
  host: string;
  url: string;
  region: RegionalPortalSlug | null;
  isMain: boolean;
  name: string;
  title: string;
  headingSuffix: string;
  description: string;
};

export const MAIN_HOST = "events.newsify-nds.de";

export const PORTALS = {
  "events.newsify-nds.de": {
    host: "events.newsify-nds.de",
    url: "https://events.newsify-nds.de",
    region: null,
    isMain: true,
    name: "Newsify NDS Eventkalender",
    title: "Veranstaltungen in der Region | Newsify NDS",
    headingSuffix: "in der Region by NewsifyNDS",
    description:
      "Ob Stadtfest, Konzert, Ausstellung, Führung, Lesung oder Open-Air-Kino: Mit dem NewsifyNDS-Kalender für Veranstaltungen sind Sie stets „up to date“, was in Schöppenstedt, Schöningen, Helmstedt, Wolfenbüttel, Königslutter und Braunschweig alles abgeht.",
  },

  "veranstaltungen-braunschweig.de": {
    host: "veranstaltungen-braunschweig.de",
    url: "https://veranstaltungen-braunschweig.de",
    region: "braunschweig",
    isMain: false,
    name: "Veranstaltungen Braunschweig",
    title: "Veranstaltungen in Braunschweig",
    headingSuffix: "in Braunschweig by NewsifyNDS",
    description:
      "Ob Stadtfest, Konzert, Ausstellung, Führung, Lesung oder Open-Air-Kino: Mit dem NewsifyNDS-Veranstaltungskalender bleiben Sie stets „up to date“ und erfahren, was in Braunschweig alles los ist.",
  },

  "veranstaltungen-wolfenbuettel.de": {
    host: "veranstaltungen-wolfenbuettel.de",
    url: "https://veranstaltungen-wolfenbuettel.de",
    region: "wolfenbuettel",
    isMain: false,
    name: "Veranstaltungen Wolfenbüttel",
    title: "Veranstaltungen im Landkreis Wolfenbüttel",
    headingSuffix: "im Landkreis Wolfenbüttel by NewsifyNDS",
    description:
      "Ob Stadtfest, Konzert, Ausstellung, Führung, Lesung oder Open-Air-Kino: Mit dem NewsifyNDS-Veranstaltungskalender bleiben Sie stets „up to date“ und erfahren, was im Landkreis Wolfenbüttel alles los ist.",
  },

  "veranstaltungen-helmstedt.de": {
    host: "veranstaltungen-helmstedt.de",
    url: "https://veranstaltungen-helmstedt.de",
    region: "helmstedt",
    isMain: false,
    name: "Veranstaltungen Helmstedt",
    title: "Veranstaltungen im Landkreis Helmstedt",
    headingSuffix: "im Landkreis Helmstedt by NewsifyNDS",
    description:
      "Ob Stadtfest, Konzert, Ausstellung, Führung, Lesung oder Open-Air-Kino: Mit dem NewsifyNDS-Veranstaltungskalender bleiben Sie stets „up to date“ und erfahren, was im Landkreis Helmstedt alles los ist.",
  },

  "veranstaltung-wolfsburg.de": {
    host: "veranstaltung-wolfsburg.de",
    url: "https://veranstaltung-wolfsburg.de",
    region: "wolfsburg",
    isMain: false,
    name: "Veranstaltungen Wolfsburg",
    title: "Veranstaltungen in Wolfsburg",
    headingSuffix: "in Wolfsburg by NewsifyNDS",
    description:
      "Ob Stadtfest, Konzert, Ausstellung, Führung, Lesung oder Open-Air-Kino: Mit dem NewsifyNDS-Veranstaltungskalender bleiben Sie stets „up to date“ und erfahren, was in Wolfsburg alles los ist.",
  },
} as const satisfies Record<string, PortalConfig>;

export const TEST_HOSTS = {
  "events.newsify-nds.de": "eventsneu.newsify-nds.de",
  "veranstaltungen-helmstedt.de": "eventshe.newsify-nds.de",
  "veranstaltungen-wolfenbuettel.de": "eventswf.newsify-nds.de",
  "veranstaltungen-braunschweig.de": "eventsbs.newsify-nds.de",
  "veranstaltung-wolfsburg.de": "eventswob.newsify-nds.de",
} as const satisfies Record<keyof typeof PORTALS, string>;

export function isTestHost(host: string): boolean {
  return Object.values(TEST_HOSTS).some((testHost) => testHost === host);
}

export function normalizeHost(host: string | null): string {
  if (!host) {
    return MAIN_HOST;
  }

  const firstHost = host.split(",")[0]?.trim().toLowerCase() ?? "";

  return firstHost
    .replace(/^https?:\/\//, "")
    .replace(/:\d+$/, "")
    .replace(/^www\./, "");
}

export function resolvePortal(host: string | null): PortalConfig {
  const normalizedHost = normalizeHost(host);

  for (const portal of Object.values(PORTALS)) {
    if (TEST_HOSTS[portal.host] === normalizedHost) {
      return { ...portal, host: normalizedHost, url: `https://${normalizedHost}` };
    }
  }

  return PORTALS[normalizedHost as keyof typeof PORTALS] ?? PORTALS[MAIN_HOST];
}

export function getEventHost(region: EventRegionSlug | null): string {
  switch (region) {
    case "braunschweig":
      return "veranstaltungen-braunschweig.de";

    case "wolfenbuettel":
      return "veranstaltungen-wolfenbuettel.de";

    case "helmstedt":
      return "veranstaltungen-helmstedt.de";

    case "wolfsburg":
      return "veranstaltung-wolfsburg.de";

    case "boerde":
    case "sonstige":
    case null:
    default:
      return MAIN_HOST;
  }
}

export function getEventBaseUrl(region: EventRegionSlug | null): string {
  return `https://${getEventHost(region)}`;
}

export function getEventPath(slug: string): string {
  const normalizedSlug = slug.trim();

  return `/events/${encodeURIComponent(normalizedSlug)}`;
}

export function getEventUrl(
  slug: string,
  region: EventRegionSlug | null
): string {
  return `${getEventBaseUrl(region)}${getEventPath(slug)}`;
}
