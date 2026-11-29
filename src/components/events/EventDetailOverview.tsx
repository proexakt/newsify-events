import Image from "next/image";
import { AddToCalendar } from "./AddToCalendar";
import type { EventDetail } from "@/types/events";
import type { CSSProperties } from "react";
import styles from "./EventDetailOverview.module.css";

type EventDetailOverviewProps = {
  event: EventDetail;
};

function formatDatePart(value: string, timezone: string): string {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: timezone,
  }).format(new Date(value));
}

function formatTimePart(value: string, timezone: string): string {
  return new Intl.DateTimeFormat("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date(value));
}

function formatEventDate(event: EventDetail): string {
  const start = formatDatePart(event.date.start, event.date.timezone);

  const end = formatDatePart(event.date.end, event.date.timezone);

  return start === end ? start : `${start} – ${end}`;
}

function formatEventTime(event: EventDetail): string {
  if (event.date.all_day) {
    return "Ganztägig";
  }

  const start = formatTimePart(event.date.start, event.date.timezone);

  const end = formatTimePart(event.date.end, event.date.timezone);

  return start === end ? start : `${start} – ${end}`;
}

function createAddress(event: EventDetail): string {
  if (!event.location) {
    return "";
  }

  return [
    event.location.address,
    event.location.town,
    event.location.postcode,
    event.location.state,
  ]
    .filter(Boolean)
    .join(", ");
}

export function EventDetailOverview({ event }: EventDetailOverviewProps) {
  const address = createAddress(event);

  return (
    <section
      className={[styles.section, !event.image ? styles.withoutImage : ""]
        .filter(Boolean)
        .join(" ")}
      aria-label="Veranstaltungsdetails"
    >
      <div className={styles.details}>
        <div className={styles.information}>
          {event.location ? (
            <div className={styles.group}>
              <h2 className={styles.heading}>Wo</h2>

              <div className={styles.metaLine}>
                <span className={styles.icon} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 21s7-6.1 7-12A7 7 0 0 0 5 9c0 5.9 7 12 7 12Z" />
                    <circle cx="12" cy="9" r="2.5" />
                  </svg>
                </span>

                <div>
                  <p className={styles.locationName}>{event.location.name}</p>

                  {address ? <p className={styles.address}>{address}</p> : null}
                </div>
              </div>
            </div>
          ) : null}

          {event.categories.length > 0 ? (
            <div className={styles.group}>
              <h2 className={styles.heading}>Veranstaltungstyp</h2>

              <div className={styles.metaLine}>
                <span className={styles.icon} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M3 6h7l2 3h9v10H3Z" />
                  </svg>
                </span>

                <ul className={styles.categories}>
                  {event.categories.map((category) => (
                    <li key={category.id}>{category.name}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </div>

        <div className={styles.when}>
          <h2 className={styles.heading}>Wann</h2>

          <div className={styles.metaLine}>
            <span className={styles.icon} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <rect x="3" y="5" width="18" height="16" rx="1" />
                <path d="M8 3v4M16 3v4M3 10h18" />
              </svg>
            </span>

            <time dateTime={event.date.start}>{formatEventDate(event)}</time>
          </div>

          <div className={styles.metaLine}>
            <span className={styles.icon} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>

            <span>{formatEventTime(event)}</span>
          </div>

          <AddToCalendar event={event} />
        </div>
      </div>

      {event.image ? (
        <figure
          className={styles.figure}
          style={
            {
              "--event-color": event.category?.color ?? "var(--color-event-detail-category-default)",
            } as CSSProperties
          }
        >
          <Image
            src={event.image.url}
            alt={event.image.alt || event.title}
            width={event.image.width ?? 900}
            height={event.image.height ?? 600}
            sizes="(max-width: 900px) 100vw, 32vw"
            className={styles.image}
          />
        </figure>
      ) : null}
    </section>
  );
}
