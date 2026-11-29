import Link from "next/link";
import type { CSSProperties } from "react";

import { getEventPath } from "@/config/portals";
import type { CalendarEvent } from "@/types/events";

import { MobileEventCalendar } from "./MobileEventCalendar";
import styles from "./EventCalendar.module.css";

type EventCalendarProps = {
  events: CalendarEvent[];
  month: string;
  previousMonthHref: string;
  nextMonthHref: string;
  todayHref: string;
};

type CalendarSegment = {
  event: CalendarEvent;
  week: number;
  startColumn: number;
  endColumn: number;
  startsHere: boolean;
  endsHere: boolean;
  lane: number;
};

type SegmentGroup = {
  event: CalendarEvent;
  segments: Omit<CalendarSegment, "lane">[];
};

const WEEKDAYS = ["Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa.", "So."];

function parseDateKey(value: string): Date {
  const dateKey = value.slice(0, 10);

  return new Date(`${dateKey}T00:00:00.000Z`);
}

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);

  result.setUTCDate(result.getUTCDate() + days);

  return result;
}

function differenceInDays(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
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

function getCalendarEventColors(categoryColor?: string | null) {
  const candidate = categoryColor?.trim() ?? "";
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(candidate)) {
    return {
      background: "var(--color-newsify-icon-blue)",
      text: "var(--color-background)",
    };
  }

  const shortOrFull = candidate.slice(1);
  const hex =
    shortOrFull.length === 3
      ? [...shortOrFull].map((digit) => digit.repeat(2)).join("")
      : shortOrFull;
  const [red, green, blue] = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  const whiteContrast = 1.05 / (luminance + 0.05);
  const blackContrast = (luminance + 0.05) / 0.05;

  return {
    background: candidate,
    text:
      whiteContrast >= blackContrast
        ? "var(--color-background)"
        : "var(--color-black)",
  };
}

function formatTime(event: CalendarEvent): string {
  if (event.date.all_day) {
    return "";
  }

  return new Intl.DateTimeFormat("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: event.date.timezone,
  }).format(new Date(event.date.start));
}

function getEventLinkLabel(event: CalendarEvent, time: string): string {
  const formatter = new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const start = parseDateKey(event.date.start);
  const end = parseDateKey(event.date.end);

  const date =
    formatDateKey(start) === formatDateKey(end)
      ? formatter.format(start)
      : formatter.formatRange(start, end);

  // Die sichtbare Beschriftung steht auch am Anfang des zugänglichen Namens.
  const title = time ? `${time} – ${event.title}` : event.title;

  return [title, date, event.date.all_day ? "ganztägig" : null]
    .filter(Boolean)
    .join(", ");
}

function createSegmentGroups(
  events: CalendarEvent[],
  calendarStart: Date,
  calendarEnd: Date
): SegmentGroup[] {
  return events.flatMap((event) => {
    const actualStart = parseDateKey(event.date.start);

    const actualEnd = parseDateKey(event.date.end);

    if (actualEnd < calendarStart || actualStart > calendarEnd) {
      return [];
    }

    const visibleStart =
      actualStart < calendarStart ? calendarStart : actualStart;

    const visibleEnd = actualEnd > calendarEnd ? calendarEnd : actualEnd;

    const firstIndex = differenceInDays(calendarStart, visibleStart);

    const lastIndex = differenceInDays(calendarStart, visibleEnd);

    const segments: Omit<CalendarSegment, "lane">[] = [];

    let currentIndex = firstIndex;

    while (currentIndex <= lastIndex) {
      const week = Math.floor(currentIndex / 7);

      const weekEndIndex = week * 7 + 6;

      const segmentEndIndex = Math.min(lastIndex, weekEndIndex);

      segments.push({
        event,
        week,
        startColumn: (currentIndex % 7) + 1,
        endColumn: (segmentEndIndex % 7) + 1,
        startsHere:
          formatDateKey(addDays(calendarStart, currentIndex)) ===
          formatDateKey(actualStart),
        endsHere:
          formatDateKey(addDays(calendarStart, segmentEndIndex)) ===
          formatDateKey(actualEnd),
      });

      currentIndex = segmentEndIndex + 1;
    }

    return [
      {
        event,
        segments,
      },
    ];
  });
}

function assignLanes(groups: SegmentGroup[]): CalendarSegment[] {
  const occupancy: Array<Array<Array<[number, number]>>> = Array.from(
    { length: 6 },
    () => []
  );

  const sortedGroups = [...groups].sort((a, b) => {
    const aStart = new Date(a.event.date.start).getTime();

    const bStart = new Date(b.event.date.start).getTime();

    if (aStart !== bStart) {
      return aStart - bStart;
    }

    const aDuration = new Date(a.event.date.end).getTime() - aStart;

    const bDuration = new Date(b.event.date.end).getTime() - bStart;

    return bDuration - aDuration;
  });

  const result: CalendarSegment[] = [];

  for (const group of sortedGroups) {
    let lane = 0;

    while (true) {
      const hasConflict = group.segments.some((segment) => {
        const occupiedRanges = occupancy[segment.week][lane] ?? [];

        return occupiedRanges.some(
          ([start, end]) =>
            segment.startColumn <= end && segment.endColumn >= start
        );
      });

      if (!hasConflict) {
        break;
      }

      lane += 1;
    }

    for (const segment of group.segments) {
      occupancy[segment.week][lane] ??= [];

      occupancy[segment.week][lane].push([
        segment.startColumn,
        segment.endColumn,
      ]);

      result.push({
        ...segment,
        lane,
      });
    }
  }

  return result;
}

export function EventCalendar({
  events,
  month,
  previousMonthHref,
  nextMonthHref,
  todayHref,
}: EventCalendarProps) {
  const dayFormatter = new Intl.DateTimeFormat("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const monthStart = new Date(`${month}-01T00:00:00.000Z`);
  const calendarStart = getCalendarStart(monthStart);
  const calendarEnd = addDays(calendarStart, 41);
  const todayKey = getTodayKey();
  const days = Array.from({ length: 42 }, (_, index) =>
    addDays(calendarStart, index)
  );
  const segments = assignLanes(
    createSegmentGroups(events, calendarStart, calendarEnd)
  );
  const monthLabel = new Intl.DateTimeFormat("de-DE", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthStart);

  return (
    <section
      id="event-calendar"
      tabIndex={-1}
      className={styles.calendar}
      aria-label={`Veranstaltungskalender ${monthLabel}`}
    >
      <div className={styles.navigation}>
        <h2 className={styles.month}>{monthLabel}</h2>

        <div className={styles.navigationActions}>
          <Link
            href={previousMonthHref}
            className={styles.navigationButton}
            aria-label="Vorheriger Monat"
          >
            ‹
          </Link>

          <Link href={todayHref} className={styles.todayButton}>
            Heute
          </Link>

          <Link
            href={nextMonthHref}
            className={styles.navigationButton}
            aria-label="Nächster Monat"
          >
            ›
          </Link>
        </div>
      </div>

      <div className={styles.desktopCalendar}>
        <div className={styles.weekdays} aria-hidden="true">
          {WEEKDAYS.map((weekday) => (
            <div key={weekday}>{weekday}</div>
          ))}
        </div>

        <div className={styles.weeks}>
          {Array.from({ length: 6 }, (_, weekIndex) => {
            const weekDays = days.slice(weekIndex * 7, weekIndex * 7 + 7);

            const weekSegments = segments.filter(
              (segment) => segment.week === weekIndex
            );

            const laneCount = Math.max(
              4,
              ...weekSegments.map((segment) => segment.lane + 1)
            );

            const weekStyle = {
              gridTemplateRows: `34px repeat(${laneCount}, 28px) 16px`,
            } as CSSProperties;

            return (
              <div
                key={formatDateKey(weekDays[0])}
                className={styles.week}
                style={weekStyle}
              >
                {weekDays.map((day, dayIndex) => {
                  const dateKey = formatDateKey(day);

                  const isCurrentMonth =
                    day.getUTCMonth() === monthStart.getUTCMonth();

                  const dayClassNames = [
                    styles.day,
                    !isCurrentMonth ? styles.outsideMonth : "",
                    dateKey === todayKey ? styles.today : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <div
                      key={dateKey}
                      className={dayClassNames}
                      style={{
                        gridColumn: dayIndex + 1,
                        gridRow: "1 / -1",
                      }}
                    >
                      <time dateTime={dateKey}>
                        <span aria-hidden="true">{day.getUTCDate()}</span>
                        <span className={styles.visuallyHidden}>
                          {dateKey === todayKey ? "Heute, " : ""}
                          {dayFormatter.format(day)}
                        </span>
                      </time>
                    </div>
                  );
                })}

                {weekSegments.map((segment) => {
                  const eventUrl = getEventPath(segment.event.slug);

                  const time = formatTime(segment.event);

                  const classNames = [
                    styles.event,
                    segment.startsHere
                      ? styles.eventStart
                      : styles.eventContinuationStart,
                    segment.endsHere
                      ? styles.eventEnd
                      : styles.eventContinuationEnd,
                  ].join(" ");

                  const colors = getCalendarEventColors(
                    segment.event.category?.color
                  );

                  const eventStyle = {
                    gridColumn: `${segment.startColumn} / ${
                      segment.endColumn + 1
                    }`,
                    gridRow: segment.lane + 2,
                    "--calendar-event-color": colors.background,
                    "--calendar-event-text": colors.text,
                  } as CSSProperties;

                  return (
                    <a
                      key={`${segment.event.id}-${weekIndex}`}
                      href={eventUrl}
                      aria-label={getEventLinkLabel(segment.event, time)}
                      className={classNames}
                      style={eventStyle}
                      title={segment.event.title}
                    >
                      <span className={styles.eventText}>
                        {time ? `${time} – ` : ""}
                        {segment.event.title}
                      </span>
                    </a>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <MobileEventCalendar
        events={events.map(({ id, slug, title, date, category, location }) => ({
          id,
          slug,
          title,
          date,
          category: category ? { color: category.color } : null,
          location: location ? { name: location.name, town: location.town } : null,
        }))}
        month={month}
      />
    </section>
  );
}
