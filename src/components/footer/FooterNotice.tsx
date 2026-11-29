"use client";

import { BrandText } from "@/components/ui/BrandText";
import { useRef } from "react";
import type { MouseEvent } from "react";

import styles from "./FooterNotice.module.css";

export function FooterNotice() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  function openDialog() {
    dialogRef.current?.showModal();
    titleRef.current?.focus();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      closeDialog();
    }
  }

  return (
    <div className={styles.notice}>
      <button type="button" className={styles.trigger} onClick={openDialog}>
        Bitte beachten Sie unsere Hinweise zu Veranstalter,
        Veranstaltungsangaben und Haftung.
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="event-notice-title"
        onClick={handleBackdropClick}
      >
        <div className={styles.modal}>
          <button
            type="button"
            className={styles.close}
            onClick={closeDialog}
            aria-label="Hinweis schließen"
          >
            ×
          </button>

          <h2
            id="event-notice-title"
            className={styles.title}
            ref={titleRef}
            tabIndex={-1}
          >
            Hinweis zu den Veranstaltungsangaben
          </h2>

          <div className={styles.content}>
            <p>
              <BrandText text="Newsify" /> stellt den Veranstaltungskalender ausschließlich als
              Informationsangebot zur Verfügung und präsentiert darin
              Veranstaltungen verschiedener Veranstalter. Sofern nicht
              ausdrücklich anders angegeben, ist <BrandText text="Newsify" /> weder Veranstalter noch
              Mitveranstalter der aufgeführten Veranstaltungen.
            </p>

            <p>
              Die veröffentlichten Veranstaltungsinformationen werden von den
              jeweiligen Veranstaltern oder anderen Dritten bereitgestellt. Für
              die Richtigkeit, Vollständigkeit und Aktualität dieser Angaben ist
              ausschließlich der jeweilige Veranstalter verantwortlich. <BrandText text="Newsify" />
              übernimmt hierfür keine Gewähr.
            </p>

            <p>
              Termine, Veranstaltungsorte, Eintrittspreise, Programme und
              sonstige Angaben können sich kurzfristig ändern. Veranstaltungen
              können zudem verschoben oder abgesagt werden. Besucherinnen und
              Besucher werden daher gebeten, sich vor der Anreise direkt beim
              Veranstalter über den aktuellen Stand zu informieren.
            </p>

            <p>
              Für Buchungen, Ticketverkäufe, die Durchführung der Veranstaltung
              sowie daraus entstehende Ansprüche ist ausschließlich der
              jeweilige Veranstalter verantwortlich.
            </p>
          </div>
        </div>
      </dialog>
    </div>
  );
}
