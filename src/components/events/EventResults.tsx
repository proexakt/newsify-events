import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import { getEventPath } from "@/config/portals";
import type { EventDate, EventSummary } from "@/types/events";

import styles from "./EventResults.module.css";

type EventResultsProps = {
  events: EventSummary[];
};

type MetaLineProps = {
  icon: "calendar" | "clock" | "location" | "category";
  children: ReactNode;
};

function createDateFormatter(timeZone: string) {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone,
  });
}

function createTimeFormatter(timeZone: string) {
  return new Intl.DateTimeFormat("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  });
}

function formatEventDates(date: EventDate): string {
  const start = new Date(date.start);
  const end = new Date(date.end);
  const formatter = createDateFormatter(date.timezone);

  const startDate = formatter.format(start);
  const endDate = formatter.format(end);

  return startDate === endDate ? startDate : `${startDate} - ${endDate}`;
}

function formatEventTime(date: EventDate): string {
  if (date.all_day) {
    return "Ganztägig";
  }

  const start = new Date(date.start);
  const end = new Date(date.end);
  const formatter = createTimeFormatter(date.timezone);

  return `${formatter.format(start)} - ${formatter.format(end)} Uhr`;
}

function MetaIcon({ type }: { type: MetaLineProps["icon"] }) {
  if (type === "calendar") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M7 2v3M17 2v3M3.5 9h17M5.5 4h13a2 2 0 0 1 2 2v14h-17V6a2 2 0 0 1 2-2Z" />
      </svg>
    );
  }

  if (type === "clock") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3.5 2" />
      </svg>
    );
  }

  if (type === "location") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 22s7-6.25 7-13a7 7 0 1 0-14 0c0 6.75 7 13 7 13Z" />
        <circle cx="12" cy="9" r="2.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M3 6.5h7l2 2h9v10H3v-12Z" />
    </svg>
  );
}

function MetaLine({ icon, children }: MetaLineProps) {
  return (
    <div className={styles.metaLine}>
      <span className={styles.metaIcon}>
        <MetaIcon type={icon} />
      </span>

      <div className={styles.metaContent}>{children}</div>
    </div>
  );
}

export function EventResults({ events }: EventResultsProps) {
  if (events.length === 0) {
    return (
      <p className={styles.empty}>
        Für diese Auswahl wurden keine Veranstaltungen gefunden.
      </p>
    );
  }

  return (
    <div className={styles.grid}>
      {events.map((event) => {
        const eventUrl = getEventPath(event.slug);

        const cardStyle = {
          "--event-category-color": event.category?.color ?? "var(--color-newsify-blue)",
        } as CSSProperties;

        const locationName = event.location
          ? [event.location.name, event.location.town]
              .filter(Boolean)
              .join(", ")
          : null;

        return (
          <article key={event.id} className={styles.card} style={cardStyle}>
            {event.image ? (
              <div className={styles.imageLink}>
                <Image
                  src={event.image.url}
                  alt={event.image.alt || event.title}
                  fill
                  sizes="(max-width: 600px) 90vw, (max-width: 900px) calc(45vw - 10px), (max-width: 1137px) calc(22.5vw - 15px), 241px"
                  className={styles.image}
                />
              </div>
            ) : null}

            <div className={styles.info}>
              <h3 className={styles.title}>
                <a href={eventUrl}>{event.title}</a>
              </h3>

              <div className={styles.meta}>
                <MetaLine icon="calendar">
                  <time dateTime={event.date.start}>
                    {formatEventDates(event.date)}
                  </time>
                </MetaLine>

                <MetaLine icon="clock">
                  <span>{formatEventTime(event.date)}</span>
                </MetaLine>

                {locationName ? (
                  <MetaLine icon="location">
                    <span className={styles.metaReference}>{locationName}</span>
                  </MetaLine>
                ) : null}

                {event.categories.length > 0 ? (
                  <MetaLine icon="category">
                    <ul className={styles.categories}>
                      {event.categories.map((category) => (
                        <li key={category.id}>
                          <span className={styles.metaReference}>
                            {category.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </MetaLine>
                ) : null}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
