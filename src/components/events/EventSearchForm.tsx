"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import Link from "next/link";

import type { EventRegionSlug } from "@/config/portals";
import type { CategoryFilter, FiltersResponse } from "@/types/events";

import styles from "./EventSearchForm.module.css";
type EventView = "grid" | "calendar";

export type EventSearchValues = {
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

type EventSearchFormProps = {
  filters: FiltersResponse;
  values: EventSearchValues;
  showRegion: boolean;
  currentView: EventView;
  currentMonth: string;
};

function renderCategoryOptions(
  categories: CategoryFilter[],
  depth = 0
): ReactNode[] {
  return categories.flatMap((category) => {
    const prefix = depth > 0 ? "— ".repeat(depth) : "";

    return [
      <option key={category.id} value={category.slug}>
        {prefix}
        {category.name}
      </option>,

      ...renderCategoryOptions(category.children, depth + 1),
    ];
  });
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7 2v3M17 2v3M3.5 9h17M5.5 4h13a2 2 0 0 1 2 2v14h-17V6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

function SortIcon({ order }: { order: "asc" | "desc" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {order === "asc" ? (
        <>
          <path d="M8 18V5" />
          <path d="m4 9 4-4 4 4" />
          <path d="M15 7h5M15 12h4M15 17h3" />
        </>
      ) : (
        <>
          <path d="M8 5v13" />
          <path d="m4 14 4 4 4-4" />
          <path d="M15 7h3M15 12h4M15 17h5" />
        </>
      )}
    </svg>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}

export function EventSearchForm({
  filters,
  values,
  showRegion,
  currentView,
  currentMonth,
}: EventSearchFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [order, setOrder] = useState<"asc" | "desc">(values.order ?? "asc");
  const [view, setView] = useState<EventView>(currentView);
  const viewMenuRef = useRef<HTMLDetailsElement>(null);

  function selectView(nextView: EventView) {
    const form = document.getElementById(
      "event-search-form"
    ) as HTMLFormElement | null;

    setView(nextView);

    viewMenuRef.current?.removeAttribute("open");

    requestAnimationFrame(() => {
      form?.requestSubmit();
    });
  }

  function openAdvancedFilters() {
    dialogRef.current?.showModal();
  }

  function closeAdvancedFilters() {
    dialogRef.current?.close();
  }

  function toggleOrder() {
    setOrder((currentOrder) => (currentOrder === "asc" ? "desc" : "asc"));
  }

  return (
    <section className={styles.section} aria-labelledby="event-search-title">
      <h2 id="event-search-title" className={styles.heading}>
        Filtern und Suchen:
      </h2>

      <form
        id="event-search-form"
        className={styles.form}
        action={view === "grid" ? "/#event-results-title" : "/#event-calendar"}
        method="get"
      >
        <input type="hidden" name="orderby" value={values.orderby ?? "date"} />
        <input type="hidden" name="order" value={order} />
        <input type="hidden" name="view" value={view} />
        <input
          type="hidden"
          name="month"
          value={currentMonth}
          disabled={view !== "calendar"}
        />
        <input
          type="hidden"
          name="month"
          value={currentMonth}
          disabled={view !== "calendar"}
        />

        <div className={styles.searchField}>
          <span className={styles.fieldIcon}>
            <SearchIcon />
          </span>

          <label
            className={styles.screenReaderText}
            htmlFor="event-search-text"
          >
            Suche
          </label>

          <input
            id="event-search-text"
            type="search"
            name="search"
            defaultValue={values.search ?? ""}
            placeholder="Suche"
          />
        </div>

        <div className={styles.dateField}>
          <span className={styles.fieldIcon}>
            <CalendarIcon />
          </span>

          <label
            className={styles.screenReaderText}
            htmlFor="event-search-date"
          >
            Datum
          </label>

          <input
            id="event-search-date"
            type="date"
            name="from"
            defaultValue={values.from ?? ""}
          />
        </div>

        <div className={styles.toolbar}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={toggleOrder}
            aria-label={
              order === "asc"
                ? "Sortierung: früheste Termine zuerst. Späteste Termine zuerst anzeigen."
                : "Sortierung: späteste Termine zuerst. Früheste Termine zuerst anzeigen."
            }
            title="Sortierreihenfolge"
          >
            <SortIcon order={order} />
          </button>

          <div
            className={styles.viewSelector}
            title={view === "calendar" ? "Kalenderansicht" : "Rasteransicht"}
          >
            <details
              ref={viewMenuRef}
              className={styles.viewSelector}
              onKeyDown={(event) => {
                if (event.key !== "Escape" || !event.currentTarget.open) return;

                event.preventDefault();
                event.stopPropagation();
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }}
            >
              <summary
                aria-label={`Ansicht auswählen. Aktuell: ${
                  view === "calendar" ? "Kalenderansicht" : "Rasteransicht"
                }`}
              >
                <span className={styles.viewIcon} aria-hidden="true">
                  {view === "calendar" ? <CalendarIcon /> : <GridIcon />}
                </span>

                <span className={styles.viewArrow} />
              </summary>

              <div className={styles.viewMenu}>
                <button
                  type="button"
                  className={view === "grid" ? styles.activeView : undefined}
                  onClick={() => selectView("grid")}
                >
                  <span
                    className={styles.menuIcon}
                    aria-current={view === "grid" ? "true" : undefined}
                  >
                    <GridIcon />
                  </span>

                  <span>Raster</span>
                </button>

                <button
                  type="button"
                  className={
                    view === "calendar" ? styles.activeView : undefined
                  }
                  onClick={() => selectView("calendar")}
                >
                  <span
                    className={styles.menuIcon}
                    aria-current={view === "calendar" ? "true" : undefined}
                  >
                    <CalendarIcon />
                  </span>

                  <span>Kalender</span>
                </button>
              </div>
            </details>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.button}
            onClick={openAdvancedFilters}
          >
            Erweiterter Filter
          </button>

          <button type="submit" className={styles.button}>
            Filtern
          </button>
        </div>

        <dialog
          ref={dialogRef}
          className={styles.dialog}
          aria-labelledby="advanced-filter-title"
        >
          <div className={styles.dialogHeader}>
            <h3 id="advanced-filter-title">Erweiterte Suche</h3>

            <button
              type="button"
              className={styles.closeButton}
              onClick={closeAdvancedFilters}
              aria-label="Erweiterte Suche schließen"
            >
              ×
            </button>
          </div>

          <div className={styles.dialogContent}>
            <div className={styles.advancedGrid}>
              <label className={styles.advancedField}>
                <span>Enddatum</span>

                <input type="date" name="to" defaultValue={values.to ?? ""} />
              </label>

              {showRegion ? (
                <label className={styles.advancedField}>
                  <span>Region</span>

                  <select name="region" defaultValue={values.region ?? ""}>
                    <option value="">Alle Regionen</option>

                    {filters.regions.map((region) => (
                      <option key={region.slug} value={region.slug}>
                        {region.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              <label className={styles.advancedField}>
                <span>Veranstaltungsort</span>

                <select
                  name="location"
                  defaultValue={values.location ? String(values.location) : ""}
                >
                  <option value="">Alle Veranstaltungsorte</option>

                  {filters.locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                      {location.town ? ` – ${location.town}` : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.advancedField}>
                <span>Land</span>

                <select name="country" defaultValue={values.country ?? ""}>
                  <option value="">Alle Länder</option>

                  {filters.countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.advancedField}>
                <span>Bundesland</span>

                <select name="state" defaultValue={values.state ?? ""}>
                  <option value="">Alle Bundesländer</option>

                  {filters.states.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.advancedField}>
                <span>Ort</span>

                <select name="town" defaultValue={values.town ?? ""}>
                  <option value="">Alle Orte</option>

                  {filters.towns.map((town) => (
                    <option key={town} value={town}>
                      {town}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.advancedField}>
                <span>Kategorien</span>

                <select name="category" defaultValue={values.category ?? ""}>
                  <option value="">Alle Kategorien</option>

                  {renderCategoryOptions(filters.categories)}
                </select>
              </label>

              <label className={styles.advancedField}>
                <span>Schlagwörter</span>

                <select name="tag" defaultValue={values.tag ?? ""}>
                  <option value="">Alle Schlagwörter</option>

                  {filters.tags.map((tag) => (
                    <option key={tag.id} value={tag.slug}>
                      {tag.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className={styles.dialogActions}>
              <Link href="/" className={styles.resetButton}>
                Filter zurücksetzen
              </Link>

              <button type="submit" className={styles.button}>
                Filtern
              </button>
            </div>
          </div>
        </dialog>
      </form>
    </section>
  );
}
