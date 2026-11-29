import { verifyEventSubmission } from "@/lib/verifyEventSubmission";
import {
  checkSubmissionRate,
  consumeSubmissionToken,
} from "@/lib/eventSubmissionProtection";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await verifyEventSubmission(request))) {
    return Response.json(
      { error: "Bitte lade das Formular neu und versuche es erneut." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const headers = { "Cache-Control": "no-store" };

  const token = request.headers.get("x-event-submission-token");

  if (!token) {
    return Response.json(
      { error: "Formular-Token fehlt." },
      { status: 403, headers }
    );
  }

  try {
    const retryAfter = await checkSubmissionRate(request, "submit");

    if (retryAfter > 0) {
      return Response.json(
        { error: "Zu viele Absendeversuche. Bitte warte kurz." },
        {
          status: 429,
          headers: { ...headers, "Retry-After": String(retryAfter) },
        }
      );
    }

    if (!(await consumeSubmissionToken(token))) {
      return Response.json(
        {
          error:
            "Das Formular-Token wurde bereits verwendet oder ist abgelaufen.",
        },
        { status: 403, headers }
      );
    }
  } catch {
    return Response.json(
      { error: "Eventeinreichungen sind derzeit nicht verfügbar." },
      { status: 503, headers }
    );
  }

  if (
    !/^multipart\/form-data(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? ""
    )
  ) {
    return Response.json(
      { error: "Ungültiges Formularformat." },
      { status: 415, headers }
    );
  }

  const maxRequestBytes = 36_000_000;

  function requestTooLarge() {
    return Response.json(
      { error: "Das Formular darf insgesamt höchstens 36 MB groß sein." },
      { status: 413, headers }
    );
  }

  const declaredLength = request.headers.get("content-length");

  if (declaredLength !== null && Number(declaredLength) > maxRequestBytes) {
    return requestTooLarge();
  }

  let data: FormData;

  try {
    const reader = request.body?.getReader();

    if (!reader) {
      return Response.json(
        { error: "Die Formulardaten fehlen." },
        { status: 400, headers }
      );
    }

    const chunks: BlobPart[] = [];
    let receivedBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        receivedBytes += value.byteLength;

        if (receivedBytes > maxRequestBytes) {
          void reader.cancel().catch(() => undefined);
          return requestTooLarge();
        }

        chunks.push(Uint8Array.from(value));
      }
    } finally {
      reader.releaseLock();
    }

    const contentType = request.headers.get("content-type") ?? "";

    data = await new Response(new Blob(chunks), {
      headers: { "Content-Type": contentType },
    }).formData();
  } catch {
    return Response.json(
      { error: "Die Formulardaten konnten nicht gelesen werden." },
      { status: 400, headers }
    );
  }

  function readText(name: string): string {
    const values = data.getAll(name);
    const value = values[0];
    return values.length === 1 && typeof value === "string" ? value.trim() : "";
  }

  const title = readText("title");
  const eventType = readText("eventType");

  if (
    !title ||
    (eventType !== "single" && eventType !== "recurring") ||
    readText("privacyConsent") !== "1"
  ) {
    return Response.json(
      { error: "Bitte prüfe Veranstaltungsname, Terminart und Einwilligung." },
      { status: 422, headers }
    );
  }

  data.set("timezone", "Europe/Berlin");

  function invalid(message: string) {
    return Response.json({ error: message }, { status: 422, headers });
  }

  function isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T00:00:00Z`);
    return (
      Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }

  const locationType = readText("locationType");

  if (locationType === "online") {
    let url: URL;

    try {
      url = new URL(readText("eventUrl"));
    } catch {
      return invalid("Bitte gib einen gültigen Veranstaltungslink ein.");
    }

    if (!["http:", "https:"].includes(url.protocol)) {
      return invalid(
        "Der Veranstaltungslink muss mit https:// oder http:// beginnen."
      );
    }
  } else if (locationType === "physical") {
    const locationId = readText("locationId");

    if (locationId) {
      if (
        !/^[1-9]\d*$/.test(locationId) ||
        !Number.isSafeInteger(Number(locationId))
      ) {
        return invalid(
          "Bitte wähle einen gültigen gespeicherten Veranstaltungsort."
        );
      }
    } else if (
      !readText("locationName") ||
      !readText("locationAddress") ||
      !readText("locationTown") ||
      !readText("locationRegion") ||
      !readText("locationCountry")
    ) {
      return invalid(
        "Bitte vervollständige die Angaben zum Veranstaltungsort."
      );
    }
  } else {
    return invalid("Bitte wähle einen Typ für den Veranstaltungsort.");
  }

  const frequency = readText("recurrence[frequency]");

  if (
    eventType === "recurring" &&
    !["daily", "weekly", "monthly", "yearly", "on"].includes(frequency)
  ) {
    return invalid("Bitte wähle eine gültige Wiederholung.");
  }

  if (eventType === "recurring" && frequency === "on") {
    const dates = readText("recurrence[dates]")
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean);

    if (dates.length === 0 || !dates.every(isValidDate)) {
      return invalid(
        "Bitte gib pro Zeile ein gültiges Datum im Format JJJJ-MM-TT ein."
      );
    }
  } else {
    const start = readText("startDate");
    const end = readText("endDate");

    if (!isValidDate(start) || !isValidDate(end) || end < start) {
      return invalid("Bitte prüfe Start- und Enddatum.");
    }
  }

  const allowedWeekdays = new Set([
    "mon",
    "tue",
    "wed",
    "thu",
    "fri",
    "sat",
    "sun",
  ]);
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

  function isWholeNumber(value: string, minimum: number): boolean {
    return (
      /^\d+$/.test(value) &&
      Number.isSafeInteger(Number(value)) &&
      Number(value) >= minimum
    );
  }

  if (eventType === "recurring") {
    if (
      frequency !== "on" &&
      !isWholeNumber(readText("recurrence[interval]"), 1)
    ) {
      return invalid("Bitte gib ein gültiges Wiederholungsintervall ein.");
    }

    if (frequency === "weekly") {
      const days = data.getAll("recurrence[weekdays][]");

      if (
        days.length === 0 ||
        days.length > 7 ||
        new Set(days).size !== days.length ||
        days.some((day) => typeof day !== "string" || !allowedWeekdays.has(day))
      ) {
        return invalid("Bitte wähle gültige Wochentage für die Wiederholung.");
      }
    }

    if (frequency === "monthly") {
      const pattern = readText("recurrence[monthlyPattern]");

      if (pattern !== "date" && pattern !== "weekday") {
        return invalid("Bitte wähle eine gültige Monatsregel.");
      }

      if (
        pattern === "weekday" &&
        (!["1", "2", "3", "4", "5", "-1"].includes(
          readText("recurrence[weekNumber]")
        ) ||
          !allowedWeekdays.has(readText("recurrence[weekday]")))
      ) {
        return invalid("Bitte prüfe Wochentag und Position im Monat.");
      }
    }
  }

  const windowIndexes = new Set<string>();

  for (const key of data.keys()) {
    const match = /^timeWindows\[(0|[1-9]\d*)\]\[/.exec(key);
    if (match) windowIndexes.add(match[1]);
  }

  if (windowIndexes.size === 0) {
    return invalid("Bitte gib mindestens ein Zeitfenster an.");
  }

  for (let index = 0; index < windowIndexes.size; index++) {
    if (!windowIndexes.has(String(index))) {
      return invalid("Die übermittelten Zeitfenster sind ungültig.");
    }

    const prefix = `timeWindows[${index}]`;
    const allDayKey = `${prefix}[isAllDay]`;
    const slotsKey = `${prefix}[useSlots]`;

    if (data.has(allDayKey)) {
      if (
        readText(allDayKey) !== "1" ||
        windowIndexes.size !== 1 ||
        data.has(slotsKey) ||
        data.has(`${prefix}[start]`) ||
        data.has(`${prefix}[end]`)
      ) {
        return invalid(
          "Ganztägig ist nur bei einem einzelnen Zeitfenster ohne Uhrzeiten möglich."
        );
      }

      continue;
    }

    if (
      !timePattern.test(readText(`${prefix}[start]`)) ||
      !timePattern.test(readText(`${prefix}[end]`))
    ) {
      return invalid(`Bitte prüfe die Uhrzeiten für Zeitfenster ${index + 1}.`);
    }

    if (!data.has(slotsKey)) continue;

    if (readText(slotsKey) !== "1") {
      return invalid(
        `Die Einstellungen für Zeitfenster ${index + 1} sind ungültig.`
      );
    }

    for (const field of ["duration", "buffer", "frequency"]) {
      const value = readText(`${prefix}[${field}][value]`);
      const unit = readText(`${prefix}[${field}][unit]`);

      if (!isWholeNumber(value, 0) || !["minutes", "hours"].includes(unit)) {
        return invalid(
          `Bitte prüfe die erweiterten Einstellungen für Zeitfenster ${
            index + 1
          }.`
        );
      }
    }
  }

  const images = data.getAll("image");

  if (images.length > 1) {
    return invalid("Bitte lade höchstens ein Veranstaltungsbild hoch.");
  }

  const image = images[0];

  if (image !== undefined) {
    if (typeof image === "string") {
      return invalid("Bitte wähle eine Bilddatei aus.");
    }

    // Browser können bei einem leeren Dateifeld einen leeren Dateieintrag senden.
    if (image.name === "" && image.size === 0) {
      data.delete("image");
    } else {
      const allowedImageTypes = new Set([
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "image/heic",
      ]);

      if (image.size > 35_000_000) {
        return Response.json(
          { error: "Das Veranstaltungsbild darf höchstens 35 MB groß sein." },
          { status: 413, headers }
        );
      }

      if (image.size === 0 || !allowedImageTypes.has(image.type)) {
        return invalid(
          "Bitte lade ein Bild als JPEG, PNG, GIF, WebP oder HEIC hoch."
        );
      }
    }
  }

  const backend = process.env.NEWSIFY_EVENTS_API_URL?.trim();
  const secret = process.env.NEWSIFY_EVENT_SUBMISSION_SECRET;

  if (!backend || !secret) {
    return Response.json(
      { error: "Eventeinreichungen sind derzeit nicht verfügbar." },
      { status: 503, headers }
    );
  }

  try {
    const url = new URL(
      `${backend.replace(
        /\/+$/,
        ""
      )}/wp-json/newsify/v1/event-portal/submissions`
    );

    if (url.protocol !== "https:") {
      return Response.json(
        {
          error:
            "Die Verbindung zum Veranstaltungs-Backend ist nicht konfiguriert.",
        },
        { status: 503, headers }
      );
    }

    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "X-Newsify-Submission-Secret": secret,
      },
      body: data,
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    });

    if (upstream.status === 201) {
      return Response.json({ ok: true }, { status: 201, headers });
    }

    if (upstream.status === 422) {
      const result = await upstream.json().catch(() => null);
      const code = typeof result?.code === "string" ? result.code : null;

      console.warn("Eventeinreichung: WordPress-Validierung", code);

      return Response.json(
        { error: "WordPress hat die Veranstaltungsdaten abgelehnt.", code },
        { status: 422, headers }
      );
    }

    if (upstream.status === 501) {
      return Response.json(
        {
          error:
            "WordPress wurde erreicht. Die Speicherung ist noch nicht angebunden.",
        },
        { status: 501, headers }
      );
    }

    console.error(
      "Eventeinreichung: unerwartete WordPress-Antwort",
      upstream.status
    );
  } catch {
    console.error("Eventeinreichung: WordPress-Aufruf fehlgeschlagen");
  }

  return Response.json(
    { error: "Die Einreichung konnte nicht verarbeitet werden." },
    { status: 502, headers }
  );
}
