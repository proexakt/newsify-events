"use client";

import { useState, useEffect, useId, useRef, type SubmitEvent } from "react";
import Link from "next/link";

import styles from "./EventSubmissionForm.module.css";

type Option = {
  id: number;
  name: string;
};

type LocationOption = Option & {
  town: string;
};

type EventSubmissionFormProps = {
  categoryGroups?: {
    id: number;
    name: string;
    options: Option[];
  }[];

  onSubmit?: (data: FormData) => Promise<void>;
};

const weekdays = [
  ["mon", "Montag"],
  ["tue", "Dienstag"],
  ["wed", "Mittwoch"],
  ["thu", "Donnerstag"],
  ["fri", "Freitag"],
  ["sat", "Samstag"],
  ["sun", "Sonntag"],
] as const;

const regions = [
  ["wolfenbuettel", "Landkreis Wolfenbüttel"],
  ["helmstedt", "Landkreis Helmstedt"],
  ["braunschweig", "Stadt Braunschweig"],
  ["wolfsburg", "Stadt Wolfsburg"],
  ["boerde", "Landkreis Börde"],
  ["sonstige", "Sonstige"],
] as const;

const slotFields = [
  ["duration", "Dauer", 1],
  ["buffer", "Puffer", 0],
  ["frequency", "Häufigkeit", 1],
] as const;

function FieldTooltip({ label, text }: { label: string; text: string }) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);

  return (
    <span
      className={styles.tooltipAnchor}
      data-dismissed={dismissed ? "true" : undefined}
      onMouseEnter={() => setDismissed(false)}
      onBlur={() => setDismissed(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setDismissed(true);
      }}
    >
      <button
        type="button"
        className={styles.tooltipButton}
        aria-label={label}
        aria-describedby={id}
        onClick={() => setDismissed(false)}
      >
        ?
      </button>
      <span id={id} role="tooltip" className={styles.tooltipBubble}>
        {text}
      </span>
    </span>
  );
}

function EventImageUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  function selectFile(files: FileList | null) {
    const input = inputRef.current;
    if (!input) return;

    setError("");

    const file = files?.[0];

    if (
      !file ||
      files.length !== 1 ||
      file.size === 0 ||
      file.size > 35_000_000
    ) {
      input.value = "";
      setFileName("");

      if (files?.length) {
        setError("Bitte wähle genau ein Bild mit höchstens 35 MB.");
      }

      return;
    }

    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    setFileName(file.name);
  }

  return (
    <div>
      <label htmlFor="submission-image">Bild hochladen (optional)</label>

      <div
        className={styles.dropzone}
        data-dragging={dragging ? "true" : undefined}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          selectFile(event.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          id="submission-image"
          name="image"
          type="file"
          accept="image/gif,image/jpeg,image/png,image/webp,image/heic,.heic"
          aria-describedby="submission-image-hint"
          onChange={(event) => selectFile(event.currentTarget.files)}
        />

        <span className={styles.dropzoneText} aria-hidden="true">
          Bild hier ablegen oder <u>Datei auswählen</u>
        </span>
      </div>

      <p id="submission-image-hint" className={styles.hint}>
        JPEG, PNG, GIF, WebP oder HEIC · bis 35 MB
      </p>

      <div role="status">{fileName ? `Ausgewählt: ${fileName}` : ""}</div>
      <div role="alert">{error}</div>
    </div>
  );
}

function TimeWindow({
  index,
  multiple,
  onRemove,
}: {
  index: number;
  multiple: boolean;
  onRemove?: () => void;
}) {
  const [allDay, setAllDay] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [start, setStart] = useState("00:00");
  const [end, setEnd] = useState(index === 0 ? "23:59" : "00:00");
  const name = `timeWindows[${index}]`;
  const settingsId = `time-window-settings-${index}`;

  const isAllDay = allDay && !multiple;

  return (
    <fieldset className={styles.timeWindow}>
      <legend className={styles.visuallyHidden}>Zeitfenster {index + 1}</legend>

      <div className={styles.timeRow}>
        <input
          type="time"
          name={`${name}[start]`}
          aria-label={`Startzeit, Zeitfenster ${index + 1}`}
          value={isAllDay ? "00:00" : start}
          onChange={(event) => setStart(event.target.value)}
          disabled={isAllDay}
          required
        />

        <span aria-hidden="true">bis</span>

        <input
          type="time"
          name={`${name}[end]`}
          aria-label={`Endzeit, Zeitfenster ${index + 1}`}
          value={isAllDay ? "23:59" : end}
          onChange={(event) => setEnd(event.target.value)}
          disabled={isAllDay}
          required
        />

        <div className={styles.timeActions}>
          {!multiple && (
            <button
              type="button"
              className={styles.iconButton}
              aria-label="Ganztägig"
              aria-pressed={isAllDay}
              title="Ganztägig"
              onClick={() => setAllDay((value) => !value)}
            >
              <span className={styles.allDayIcon} aria-hidden="true">
                24
              </span>
            </button>
          )}

          <button
            type="button"
            className={styles.iconButton}
            aria-label={`Erweiterte Einstellungen, Zeitfenster ${index + 1}`}
            aria-expanded={expanded && !isAllDay}
            aria-controls={settingsId}
            title="Erweiterte Einstellungen"
            disabled={isAllDay}
            onClick={() => setExpanded((value) => !value)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 5h7m4 0h9M2 12h13m4 0h3M2 19h4m4 0h12" />
              <circle cx="11" cy="5" r="2" />
              <circle cx="17" cy="12" r="2" />
              <circle cx="8" cy="19" r="2" />
            </svg>
          </button>

          {onRemove && (
            <button
              type="button"
              className={styles.iconButton}
              aria-label={`Zeitfenster ${index + 1} entfernen`}
              title="Zeitfenster entfernen"
              onClick={onRemove}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {isAllDay && <input type="hidden" name={`${name}[isAllDay]`} value="1" />}

      <div id={settingsId} hidden={!expanded || isAllDay}>
        {expanded && !isAllDay && (
          <div className={styles.slotSettings}>
            <input type="hidden" name={`${name}[useSlots]`} value="1" />

            {slotFields.map(([field, label]) => (
              <div className={styles.slotRow} key={field}>
                <label htmlFor={`${settingsId}-${field}`}>{label}</label>
                <input
                  id={`${settingsId}-${field}`}
                  name={`${name}[${field}][value]`}
                  type="number"
                  min={0}
                  step={1}
                  defaultValue={0}
                  required
                />
                <select
                  name={`${name}[${field}][unit]`}
                  aria-label={`Einheit für ${label}`}
                >
                  <option value="minutes">Minuten</option>
                  <option value="hours">Stunden</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </fieldset>
  );
}

export default function EventSubmissionForm({
  categoryGroups = [],

  onSubmit,
}: EventSubmissionFormProps) {
  const [recurring, setRecurring] = useState(false);
  const [frequency, setFrequency] = useState("weekly");
  const [monthlyPattern, setMonthlyPattern] = useState("date");
  const [startDate, setStartDate] = useState("");
  const [locationType, setLocationType] = useState("physical");
  const [locationId, setLocationId] = useState("");
  const [locationName, setLocationName] = useState("");
  const [locationResults, setLocationResults] = useState<LocationOption[]>([]);
  const [locationStatus, setLocationStatus] = useState("");

  useEffect(() => {
    const q = locationName.trim();

    if (locationType !== "physical" || locationId || q.length < 2) {
      return;
    }

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setLocationStatus("Orte werden gesucht …");

      try {
        const params = new URLSearchParams({ q });
        const response = await fetch(
          `/api/event-submission/locations?${params}`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) throw new Error("Ortssuche fehlgeschlagen");

        const { items }: { items: LocationOption[] } = await response.json();

        if (!controller.signal.aborted) {
          setLocationResults(items);
          setLocationStatus(
            items.length > 0
              ? `${items.length} passende Orte gefunden.`
              : "Kein gespeicherter Ort gefunden. Du kannst einen neuen Ort angeben."
          );
        }
      } catch {
        if (!controller.signal.aborted) {
          setLocationStatus("Die Ortssuche ist gerade nicht verfügbar.");
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [locationName, locationId, locationType]);
  const [windowIds, setWindowIds] = useState([0]);
  const [nextWindowId, setNextWindowId] = useState(1);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const addWindowRef = useRef<HTMLButtonElement>(null);
  const locationNameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (message) successHeadingRef.current?.focus();
  }, [message]);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!onSubmit || sending) return;

    const data = new FormData(event.currentTarget);
    data.set("eventType", recurring ? "recurring" : "single");

    setError("");
    setMessage("");

    if (
      recurring &&
      frequency === "weekly" &&
      !data.has("recurrence[weekdays][]")
    ) {
      setError("Wähle mindestens einen Wochentag für die Wiederholung.");
      return;
    }

    if (
      recurring &&
      frequency === "on" &&
      !String(data.get("recurrence[dates]") ?? "").trim()
    ) {
      setError("Gib mindestens ein Datum für die Terminserie ein.");
      return;
    }

    setSending(true);

    try {
      await onSubmit(data);
      setMessage(
        "Vielen Dank für deine Einreichung! Unsere Redaktion prüft deine Veranstaltung. Erst nach der Freigabe erscheint sie im Veranstaltungskalender."
      );
    } catch (error) {
      setError(
        error instanceof Error && error.message !== "Failed to fetch"
          ? error.message
          : "Die Verbindung wurde unterbrochen. Die Einreichung konnte nicht bestätigt werden."
      );
    } finally {
      setSending(false);
    }
  }

  if (message) {
    return (
      <section className={styles.form} aria-labelledby="submission-success">
        <h2 id="submission-success" ref={successHeadingRef} tabIndex={-1}>
          Veranstaltung eingereicht
        </h2>
        <p>{message}</p>
        <p>
          <Link href="/">Zurück zum Veranstaltungskalender</Link>
        </p>
      </section>
    );
  }

  return (
    <form
      className={styles.form}
      onSubmit={submit}
      encType="multipart/form-data"
    >
      <fieldset className={styles.body} disabled={sending}>
        <legend className={styles.visuallyHidden}>
          Veranstaltung einreichen
        </legend>

        <div className={styles.row}>
          <div className={styles.stack}>
            <fieldset>
              <legend>Deine Details</legend>

              <label>
                Name
                <input name="contactName" autoComplete="name" required />
              </label>

              <label>
                E-Mail
                <input
                  name="contactEmail"
                  type="email"
                  autoComplete="email"
                  required
                />
              </label>
            </fieldset>

            <fieldset>
              <legend>Veranstaltungsname</legend>

              <label>
                <span className={styles.visuallyHidden}>
                  Veranstaltungsname
                </span>
                <input
                  name="title"
                  placeholder="Veranstaltungsname *"
                  aria-describedby="event-title-hint"
                  required
                />
              </label>
              <p id="event-title-hint">
                Titel der Veranstaltung, zum Beispiel „Sommerfest im Park“.
              </p>
            </fieldset>
          </div>

          <div className={styles.stack}>
            <fieldset>
              <legend>Wann</legend>

              <div className={styles.helpRow}>
                <label>
                  <input
                    type="checkbox"
                    checked={recurring}
                    onChange={(event) => setRecurring(event.target.checked)}
                  />
                  Diese Veranstaltung findet an mehreren einzelnen Terminen
                  statt.
                </label>

                <FieldTooltip
                  label="Hilfe zu mehreren einzelnen Terminen"
                  text="Ein Stadtfest von Freitag bis Sonntag ist ein zusammenhängender Termin. Für mehrere einzelne Tage kannst du auch „An ausgewählten Tagen“ wählen. Alle Termine teilen sich eine Detailseite."
                />
              </div>

              {recurring && (
                <label>
                  Wie oft findet die Veranstaltung statt?
                  <select
                    name="recurrence[frequency]"
                    value={frequency}
                    onChange={(event) => setFrequency(event.target.value)}
                  >
                    <option value="daily">Täglich</option>
                    <option value="weekly">Wöchentlich</option>
                    <option value="monthly">Monatlich</option>
                    <option value="yearly">Jährlich</option>
                    <option value="on">An ausgewählten Tagen</option>
                  </select>
                </label>
              )}

              {recurring && frequency === "on" ? (
                <label>
                  Veranstaltungstage
                  <textarea
                    name="recurrence[dates]"
                    rows={4}
                    aria-describedby="event-dates-hint"
                    required
                  />
                  <span id="event-dates-hint" className={styles.hint}>
                    Gib ein Datum pro Zeile ein, zum Beispiel 2026-12-05.
                  </span>
                </label>
              ) : (
                <>
                  <fieldset>
                    <legend>
                      {recurring
                        ? "Zeitraum der Terminserie"
                        : "Veranstaltungstermine"}
                    </legend>

                    <div className={styles.dateRange}>
                      <label>
                        {recurring ? "Serienbeginn" : "Startdatum"}
                        <input
                          name="startDate"
                          type="date"
                          value={startDate}
                          onChange={(event) => setStartDate(event.target.value)}
                          required
                        />
                      </label>

                      <span aria-hidden="true">bis</span>

                      <label>
                        {recurring ? "Serienende" : "Enddatum"}
                        <input
                          name="endDate"
                          type="date"
                          min={startDate || undefined}
                          aria-describedby="event-end-date-hint"
                          required
                        />
                      </label>
                    </div>

                    <p id="event-end-date-hint" className={styles.hint}>
                      {recurring
                        ? "Das Serienende muss nach dem Serienbeginn liegen."
                        : "Bei einer eintägigen Veranstaltung sind Start- und Enddatum gleich."}
                    </p>
                  </fieldset>

                  {recurring && (
                    <label>
                      Abstand zwischen Wiederholungen
                      <input
                        name="recurrence[interval]"
                        type="number"
                        min={1}
                        step={1}
                        defaultValue={1}
                        aria-describedby="event-interval-hint"
                        required
                      />
                      <span id="event-interval-hint" className={styles.hint}>
                        Bei „Wöchentlich“ steht 1 für jede Woche und 2 für alle
                        zwei Wochen.
                      </span>
                    </label>
                  )}
                </>
              )}

              {recurring && frequency === "weekly" && (
                <fieldset>
                  <legend>Wochentage</legend>
                  {weekdays.map(([value, label]) => (
                    <label key={value}>
                      <input
                        type="checkbox"
                        name="recurrence[weekdays][]"
                        value={value}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
              )}

              {recurring && frequency === "monthly" && (
                <>
                  <label>
                    Wie wird der Tag im Monat bestimmt?
                    <select
                      name="recurrence[monthlyPattern]"
                      value={monthlyPattern}
                      onChange={(event) =>
                        setMonthlyPattern(event.target.value)
                      }
                    >
                      <option value="date">
                        Am gleichen Kalendertag, z. B. am 15.
                      </option>
                      <option value="weekday">
                        Nach Wochentag, z. B. am ersten Samstag
                      </option>
                    </select>
                  </label>

                  {monthlyPattern === "weekday" && (
                    <>
                      <label>
                        Position im Monat
                        <select name="recurrence[weekNumber]">
                          <option value="1">Erster</option>
                          <option value="2">Zweiter</option>
                          <option value="3">Dritter</option>
                          <option value="4">Vierter</option>
                          <option value="5">Fünfter</option>
                          <option value="-1">Letzter</option>
                        </select>
                      </label>

                      <label>
                        Wochentag
                        <select name="recurrence[weekday]">
                          {weekdays.map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}
                </>
              )}

              <fieldset className={styles.timeSection}>
                <legend>Zeiten</legend>

                {windowIds.map((id, index) => (
                  <TimeWindow
                    key={id}
                    index={index}
                    multiple={windowIds.length > 1}
                    onRemove={
                      windowIds.length > 1
                        ? () => {
                            addWindowRef.current?.focus();
                            setWindowIds((ids) =>
                              ids.filter((entry) => entry !== id)
                            );
                          }
                        : undefined
                    }
                  />
                ))}

                <div className={`${styles.helpRow} ${styles.timeWindowHelp}`}>
                  <button
                    ref={addWindowRef}
                    type="button"
                    className={styles.addWindow}
                    onClick={() => {
                      setWindowIds((ids) => [...ids, nextWindowId]);
                      setNextWindowId((id) => id + 1);
                    }}
                  >
                    <span aria-hidden="true">＋</span> Zeitfenster hinzufügen
                  </button>

                  <FieldTooltip
                    label="Hilfe zu zusätzlichen Zeitfenstern"
                    text="Ein zusätzliches Zeitfenster ist eine weitere Uhrzeit am selben Tag, etwa 10–12 Uhr und 15–17 Uhr. Bei nur einem Zeitfenster kannst du „Ganztägig“ wählen."
                  />
                </div>
              </fieldset>

              <input type="hidden" name="timezone" value="Europe/Berlin" />

              <label>
                Veranstaltungsstatus
                <select name="eventStatus" defaultValue="active">
                  <option value="active">Findet statt</option>
                  <option value="cancelled">Abgesagt</option>
                </select>
              </label>
            </fieldset>
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.stack}>
            <fieldset>
              <legend>Wo</legend>

              <label>
                Typ des Veranstaltungsortes
                <select
                  name="locationType"
                  value={locationType}
                  onChange={(event) => setLocationType(event.target.value)}
                >
                  <option value="physical">Physischer Standort</option>
                  <option value="online">Online (URL)</option>
                </select>
              </label>

              {locationType === "physical" && (
                <>
                  <div>
                    <div className={styles.fieldHeading}>
                      <label htmlFor="submission-location-name">
                        Veranstaltungsort-Name *
                      </label>

                      <FieldTooltip
                        label="Hilfe zur Ortssuche"
                        text="Tippe mindestens zwei Zeichen. Ist dein Ort nicht dabei, lass den Namen stehen und ergänze unten die Adresse."
                      />
                    </div>

                    <input
                      id="submission-location-name"
                      name="locationName"
                      ref={locationNameRef}
                      autoComplete="off"
                      maxLength={80}
                      required
                      value={locationName}
                      onChange={(event) => {
                        setLocationName(event.target.value);
                        setLocationId("");
                        setLocationResults([]);
                        setLocationStatus("");
                      }}
                    />
                  </div>

                  {locationId && (
                    <>
                      <input
                        type="hidden"
                        name="locationId"
                        value={locationId}
                      />
                      <p>Gespeicherter Veranstaltungsort ausgewählt.</p>
                    </>
                  )}

                  <div role="status">{locationId ? "" : locationStatus}</div>

                  {!locationId && locationResults.length > 0 && (
                    <ul className={styles.locationResults}>
                      {locationResults.map((location) => (
                        <li key={location.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setLocationId(String(location.id));
                              setLocationName(location.name);
                              setLocationResults([]);
                              setLocationStatus("");
                              locationNameRef.current?.focus();
                            }}
                          >
                            {location.name}
                            {location.town ? ` – ${location.town}` : ""}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {!locationId && (
                    <>
                      <label>
                        Adresse *
                        <input name="locationAddress" required />
                      </label>

                      <label>
                        Ort *
                        <input name="locationTown" required />
                      </label>

                      <label>
                        Postleitzahl
                        <input name="locationPostcode" />
                      </label>

                      <label>
                        Region *
                        <select name="locationRegion" defaultValue="" required>
                          <option value="" disabled>
                            Bitte wählen …
                          </option>
                          {regions.map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Land *
                        <select
                          name="locationCountry"
                          defaultValue="DE"
                          required
                        >
                          <option value="DE">Deutschland</option>
                        </select>
                      </label>
                    </>
                  )}
                </>
              )}

              {locationType === "online" && (
                <>
                  <label>
                    Veranstaltungslink
                    <input
                      name="eventUrl"
                      type="url"
                      placeholder="z. B. Zum Livestream"
                      required
                    />
                  </label>

                  <label>
                    Linktext
                    <input name="eventUrlLabel" />
                  </label>
                </>
              )}
            </fieldset>
          </div>

          <div className={styles.stack}>
            <fieldset>
              <div>
                <div className={styles.fieldHeading}>
                  <label htmlFor="submission-description">Beschreibung *</label>

                  <FieldTooltip
                    label="Hilfe zur Veranstaltungsbeschreibung"
                    text="Was erwartet die Gäste? Schreib dazu, ob der Eintritt etwas kostet, eine Anmeldung nötig ist oder Gäste etwas mitbringen sollen."
                  />
                </div>

                <textarea
                  id="submission-description"
                  name="description"
                  rows={8}
                  required
                />
              </div>
              <p id="event-description-hint">Details über die Veranstaltung.</p>

              <label>
                Kategorie:
                <select name="categoryIds[]" defaultValue="">
                  <option value="" disabled>
                    Bitte wählen…
                  </option>

                  {categoryGroups.map((group) => (
                    <optgroup key={group.id} label={group.name}>
                      {group.options.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            </fieldset>

            <fieldset>
              <EventImageUpload />
            </fieldset>
          </div>
        </div>

        <label>
          <input type="checkbox" name="privacyConsent" value="1" required />
          Ich stimme der Verarbeitung meiner Angaben gemäß der
          Datenschutzerklärung zu.
        </label>

        <button type="submit" disabled={!onSubmit || sending}>
          {sending ? "Wird eingereicht …" : "Veranstaltung einreichen"}
        </button>
      </fieldset>

      {!onSubmit && <p>Das Absenden ist noch nicht angebunden.</p>}
      <div role="alert">{error}</div>
      <div role="status" className={styles.visuallyHidden}>
        {sending ? "Die Veranstaltung wird eingereicht." : ""}
      </div>
    </form>
  );
}
