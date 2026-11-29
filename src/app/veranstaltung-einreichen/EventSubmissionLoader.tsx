"use client";

import dynamic from "next/dynamic";

import type { FilterLocation } from "@/types/events";

type EventSubmissionLoaderProps = {
  categoryGroups: {
    id: number;
    name: string;
    options: { id: number; name: string }[];
  }[];
};

const EventSubmissionForm = dynamic(() => import("./EventSubmissionForm"), {
  ssr: false,
  loading: () => <p role="status">Formular wird geladen …</p>,
});

async function submitEvent(data: FormData): Promise<void> {
  const tokenResponse = await fetch("/api/event-submission/token", {
    method: "POST",
    credentials: "same-origin",
  });

  if (!tokenResponse.ok) {
    throw new Error("Formular-Token konnte nicht geladen werden.");
  }

  const { token } = (await tokenResponse.json()) as { token?: unknown };

  if (typeof token !== "string" || token.length === 0) {
    throw new Error("Die Token-Antwort war ungültig.");
  }

  const response = await fetch("/api/event-submission", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "X-Event-Submission-Token": token,
    },
    body: data,
  });

  await response.clone().text();

  if (!response.ok) {
    const messages: Partial<Record<number, string>> = {
      400: "Die Formulardaten konnten nicht gelesen werden. Bitte versuche es erneut.",
      403: "Die Formularprüfung ist fehlgeschlagen. Bitte versuche es erneut.",
      413: "Der Upload ist zu groß. Wähle ein Bild mit höchstens 35 MB.",
      422: "Bitte prüfe deine Angaben. Bei mehreren Terminen prüfe auch die Wiederholungsregel.",
      429: "Du hast in kurzer Zeit zu viele Anfragen gesendet. Warte kurz und versuche es erneut.",
      503: "Veranstaltungen können gerade nicht eingereicht werden. Versuche es später erneut.",
    };

    throw new Error(
      messages[response.status] ??
        "Die Einreichung konnte nicht bestätigt werden. Falls du unsicher bist, ob sie angekommen ist, frag bei der Redaktion nach."
    );
  }
}

export function EventSubmissionLoader({
  categoryGroups,
}: EventSubmissionLoaderProps) {
  return (
    <EventSubmissionForm
      categoryGroups={categoryGroups}
      onSubmit={submitEvent}
    />
  );
}
