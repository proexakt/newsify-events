import type { EventDetail } from "@/types/events";

import styles from "./AddToCalendar.module.css";

type AddToCalendarProps = {
  event: EventDetail;
};

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getDateOnly(value: string): string {
  return value.slice(0, 10);
}

function addDay(value: string): string {
  const date = new Date(`${getDateOnly(value)}T00:00:00.000Z`);

  date.setUTCDate(date.getUTCDate() + 1);

  return date.toISOString().slice(0, 10);
}

function getGoogleDate(value: string): string {
  return new Date(value)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function getAllDayDate(value: string): string {
  return getDateOnly(value).replace(/-/g, "");
}

function createLocation(event: EventDetail): string {
  if (!event.location) {
    return "";
  }

  return [
    event.location.name,
    event.location.address,
    event.location.postcode,
    event.location.town,
    event.location.state,
    event.location.country,
  ]
    .filter(Boolean)
    .join(", ");
}

function createGoogleUrl(event: EventDetail): string {
  const parameters = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    details: stripHtml(event.content.rendered),
    location: createLocation(event),
  });

  const dates = event.date.all_day
    ? `${getAllDayDate(event.date.start)}/${getAllDayDate(
        addDay(event.date.end)
      )}`
    : `${getGoogleDate(event.date.start)}/${getGoogleDate(event.date.end)}`;

  parameters.set("dates", dates);

  if (!event.date.all_day) {
    parameters.set("ctz", event.date.timezone);
  }

  return `https://calendar.google.com/calendar/render?${parameters.toString()}`;
}

function createOutlookUrl(event: EventDetail, host: "office" | "live"): string {
  const baseUrl =
    host === "office"
      ? "https://outlook.office.com/calendar/0/deeplink/compose"
      : "https://outlook.live.com/calendar/0/deeplink/compose";

  const parameters = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: event.title,
    body: stripHtml(event.content.rendered),
    location: createLocation(event),
    allday: String(event.date.all_day),
  });

  if (event.date.all_day) {
    parameters.set("startdt", getDateOnly(event.date.start));
    parameters.set("enddt", addDay(event.date.end));
  } else {
    parameters.set("startdt", event.date.start);
    parameters.set("enddt", event.date.end);
  }

  return `${baseUrl}?${parameters.toString()}`;
}

export function AddToCalendar({ event }: AddToCalendarProps) {
  const backendUrl =
    process.env.NEWSIFY_EVENTS_API_URL?.trim().replace(/\/+$/, "") ??
    "https://events.newsify-nds.de";

  const encodedSlug = encodeURIComponent(event.slug);

  const icalUrl = `${backendUrl}/events/${encodedSlug}/ical/`;

  const webcalUrl = icalUrl.replace(/^https?:\/\//, "webcal://");

  return (
    <details className={styles.calendar}>
      <summary className={styles.trigger}>
        <span className={styles.icon} aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="3" y="5" width="18" height="16" rx="1" />
            <path d="M8 3v4M16 3v4M3 10h18" />
          </svg>
        </span>
        Zum Kalender hinzufügen
      </summary>
      <p id="add-to-calendar-new-tab">
        Google Kalender, Office 365 und Outlook Live öffnen in einem neuen Tab.
      </p>
      <div className={styles.menu}>
        <a href={icalUrl}>ICS herunterladen</a>

        <a href={webcalUrl}>iCalendar</a>

        <a
          href={createGoogleUrl(event)}
          target="_blank"
          aria-describedby="add-to-calendar-new-tab"
          rel="noopener noreferrer"
        >
          Google Kalender
        </a>

        <a
          href={createOutlookUrl(event, "office")}
          target="_blank"
          aria-describedby="add-to-calendar-new-tab"
          rel="noopener noreferrer"
        >
          Office 365
        </a>

        <a
          href={createOutlookUrl(event, "live")}
          target="_blank"
          aria-describedby="add-to-calendar-new-tab"
          rel="noopener noreferrer"
        >
          Outlook Live
        </a>
      </div>
    </details>
  );
}
