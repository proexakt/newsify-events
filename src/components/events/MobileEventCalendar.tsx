"use client";

import { useEffect, useRef, useState } from "react";

import type { CSSProperties } from "react";

import { getEventPath } from "@/config/portals";
import type { CalendarEvent } from "@/types/events";

import styles from "./MobileEventCalendar.module.css";

export type MobileCalendarEvent = Pick<CalendarEvent, "id" | "slug" | "title" | "date"> & {
  category: Pick<NonNullable<CalendarEvent["category"]>, "color"> | null;
  location: Pick<NonNullable<CalendarEvent["location"]>, "name" | "town"> | null;
};

type MobileEventCalendarProps = {
  events: MobileCalendarEvent[];
  month: string;
};

type SelectedDay = {
  date: Date;
  events: MobileCalendarEvent[];
};

const WEEKDAYS = ["M", "D", "M", "D", "F", "S", "S"];

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);

  result.setUTCDate(result.getUTCDate() + days);

  return result;
}

function getCalendarStart(monthStart: Date): Date {
  const weekday = monthStart.getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;

  return addDays(monthStart, -daysSinceMonday);
}

function getTodayKey(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;

  const month = parts.find((part) => part.type === "month")?.value;

  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function getEventsForDay(events: MobileCalendarEvent[], day: Date): MobileCalendarEvent[] {
  const dayKey = formatDateKey(day);

  return events.filter((event) => {
    const startKey = event.date.start.slice(0, 10);

    const endKey = event.date.end.slice(0, 10);

    return dayKey >= startKey && dayKey <= endKey;
  });
}

function createRingGradient(events: MobileCalendarEvent[]): string {
  const colors = events.map(
    (event) => event.category?.color ?? "var(--color-newsify-icon-blue)"
  );

  if (colors.length === 0) {
    return "none";
  }

  if (colors.length === 1) {
    return `conic-gradient(
      ${colors[0]} 0deg 330deg,
      transparent 330deg 360deg
    )`;
  }

  const segmentSize = 360 / colors.length;

  const gapSize = Math.min(8, segmentSize * 0.15);

  const stops = colors.flatMap((color, index) => {
    const start = index * segmentSize;

    const colorEnd = (index + 1) * segmentSize - gapSize;

    const segmentEnd = (index + 1) * segmentSize;

    return [
      `${color} ${start}deg ${colorEnd}deg`,
      `transparent ${colorEnd}deg ${segmentEnd}deg`,
    ];
  });

  return `conic-gradient(${stops.join(", ")})`;
}

function formatModalDate(date: Date): string {
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatEventTime(event: MobileCalendarEvent): string {
  if (event.date.all_day) {
    return "Ganztägig";
  }

  const formatter = new Intl.DateTimeFormat("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: event.date.timezone,
  });

  const start = formatter.format(new Date(event.date.start));

  const end = formatter.format(new Date(event.date.end));

  return start === end ? `${start} Uhr` : `${start} – ${end} Uhr`;
}

export function MobileEventCalendar({
  events,
  month,
}: MobileEventCalendarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [selectedDay, setSelectedDay] = useState<SelectedDay | null>(null);

  const monthStart = new Date(`${month}-01T00:00:00.000Z`);

  const calendarStart = getCalendarStart(monthStart);

  const todayKey = getTodayKey();

  const days = Array.from({ length: 42 }, (_, index) =>
    addDays(calendarStart, index)
  );

  useEffect(() => {
    if (selectedDay && !dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, [selectedDay]);

  function openDay(date: Date, dayEvents: MobileCalendarEvent[]) {
    if (dayEvents.length === 0) {
      return;
    }

    setSelectedDay({
      date,
      events: dayEvents,
    });
  }

  function closeDialog() {
    dialogRef.current?.close();
    setSelectedDay(null);
  }

  return (
    <div className={styles.mobileCalendar}>
      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAYS.map((weekday, index) => (
          <span key={`${weekday}-${index}`}>{weekday}</span>
        ))}
      </div>

      <div className={styles.days}>
        {days.map((day) => {
          const dateKey = formatDateKey(day);

          const dayEvents = getEventsForDay(events, day);

          const isCurrentMonth = day.getUTCMonth() === monthStart.getUTCMonth();

          const ringStyle = {
            "--event-ring": createRingGradient(dayEvents),
          } as CSSProperties;

          const classNames = [
            styles.day,
            !isCurrentMonth ? styles.outsideMonth : "",
            dateKey === todayKey ? styles.today : "",
            dayEvents.length > 0 ? styles.hasEvents : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={dateKey}
              type="button"
              className={classNames}
              style={ringStyle}
              onClick={() => openDay(day, dayEvents)}
              disabled={dayEvents.length === 0}
              aria-label={
                dayEvents.length > 0
                  ? `${formatModalDate(day)}, ${dayEvents.length} ${
                      dayEvents.length === 1
                        ? "Veranstaltung"
                        : "Veranstaltungen"
                    }`
                  : formatModalDate(day)
              }
              aria-current={dateKey === todayKey ? "date" : undefined}
            >
              {dayEvents.length > 0 ? (
                <span className={styles.eventRing} aria-hidden="true" />
              ) : null}

              <time dateTime={dateKey}>{day.getUTCDate()}</time>
            </button>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="calendar-day-title"
        onClose={() => setSelectedDay(null)}
      >
        {selectedDay ? (
          <div className={styles.modal}>
            <button
              type="button"
              className={styles.close}
              onClick={closeDialog}
              aria-label="Tagesansicht schließen"
            >
              ×
            </button>

            <h2 id="calendar-day-title" className={styles.modalTitle}>
              {formatModalDate(selectedDay.date)}
            </h2>

            <p id="calendar-day-new-tab">
              Veranstaltungslinks öffnen in einem neuen Tab.
            </p>
            <div className={styles.eventList}>
              {selectedDay.events.map((event) => {
                const eventUrl = getEventPath(event.slug);

                const eventStyle = {
                  "--event-color":
                    event.category?.color ?? "var(--color-newsify-icon-blue)",
                } as CSSProperties;

                return (
                  <a
                    key={event.id}
                    href={eventUrl}
                    target="_blank"
                    aria-describedby="calendar-day-new-tab"
                    rel="noopener noreferrer"
                    className={styles.event}
                    style={eventStyle}
                  >
                    <span className={styles.eventColor} aria-hidden="true" />

                    <span className={styles.eventDetails}>
                      <strong>{event.title}</strong>

                      <span>{formatEventTime(event)}</span>

                      {event.location ? (
                        <span>
                          {event.location.name}

                          {event.location.town
                            ? `, ${event.location.town}`
                            : ""}
                        </span>
                      ) : null}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
