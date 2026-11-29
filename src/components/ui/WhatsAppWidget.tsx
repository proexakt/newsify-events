"use client";

import { useEffect, useRef, useState } from "react";
import { BrandText } from "./BrandText";
import styles from "./WhatsAppWidget.module.css";

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="34"
      height="34"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.9 11.9 0 0 0 12.05 0C5.47 0 .11 5.35.1 11.94c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.96 11.96 0 0 0 5.78 1.47h.01c6.58 0 11.94-5.35 11.95-11.94a11.87 11.87 0 0 0-3.48-8.41ZM12.05 21.8a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.24-.37a9.89 9.89 0 0 1-1.52-5.25c0-5.47 4.45-9.92 9.93-9.92a9.86 9.86 0 0 1 7.01 2.91 9.85 9.85 0 0 1 2.9 7.02c0 5.47-4.45 9.92-9.95 9.92Zm5.45-7.43c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

function ChatNachrichten() {
  const texte = [
    "Hi 👋, willkommen bei NewsifyNDS",
    "Haben Sie etwas Aufregendes vor Ort entdeckt? Schicken Sie uns Ihr Video mit einem kurzen Beschreibungstext, in dem Sie erklären, worum es geht per WhatsApp!",
  ];

  const [fortschritt, setFortschritt] = useState(0);

  const ersteNachricht = Array.from(texte[0]);
  const zweiteNachricht = Array.from(texte[1]);
  const gesamt = ersteNachricht.length + zweiteNachricht.length;

  useEffect(() => {
    if (fortschritt >= gesamt) {
      return;
    }

    const timer = window.setTimeout(
      () => {
        setFortschritt((wert) => Math.min(wert + 1, gesamt));
      },
      fortschritt === ersteNachricht.length ? 650 : 28
    );

    return () => window.clearTimeout(timer);
  }, [fortschritt, gesamt, ersteNachricht.length]);

  const anzahl = fortschritt;

  return (
    <>
      <p className={styles.bubble}>
        <span className={styles.visuallyHidden}>
          <BrandText text={texte[0]} />
        </span>
        <span aria-hidden="true">
          {ersteNachricht.slice(0, anzahl).join("")}
          {anzahl < ersteNachricht.length && (
            <span className={styles.cursor}>▍</span>
          )}
        </span>
      </p>

      {anzahl > ersteNachricht.length && (
        <p
          className={`${styles.bubble} ${styles.second}`}
          aria-label={texte[1]}
        >
          <span aria-hidden="true">
            {zweiteNachricht.slice(0, anzahl - ersteNachricht.length).join("")}
            {anzahl < gesamt && <span className={styles.cursor}>▍</span>}
          </span>
        </p>
      )}
    </>
  );
}

export function WhatsAppWidget() {
  const [offen, setOffen] = useState(false);
  const [hinweis, setHinweis] = useState(false);
  const ausloeser = useRef<HTMLButtonElement>(null);
  const schliessenButton = useRef<HTMLButtonElement>(null);
  const bereitsGeoeffnet = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!bereitsGeoeffnet.current) {
        setHinweis(true);
      }
    }, 5000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!offen) return;

    schliessenButton.current?.focus();

    function beiEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOffen(false);
        ausloeser.current?.focus();
      }
    }

    window.addEventListener("keydown", beiEscape);
    return () => window.removeEventListener("keydown", beiEscape);
  }, [offen]);

  function oeffnen() {
    bereitsGeoeffnet.current = true;
    setHinweis(false);
    setOffen(true);
  }

  function schliessen() {
    setOffen(false);
    ausloeser.current?.focus();
  }

  const nachricht = encodeURIComponent(
    "Hi *NewsifyNDS*! Ich habe etwas Interessantes zu berichten."
  );

  return (
    <div className={styles.widget}>
      <button
        ref={ausloeser}
        type="button"
        className={`${styles.trigger} ${offen ? styles.hidden : ""}`}
        aria-label="WhatsApp-Kontakt öffnen"
        aria-expanded={offen}
        aria-controls="whatsapp-panel"
        onClick={oeffnen}
      >
        <WhatsAppIcon />
        {hinweis && <span className={styles.badge}>1</span>}
      </button>

      {offen && (
        <section
          id="whatsapp-panel"
          className={styles.panel}
          role="dialog"
          aria-labelledby="whatsapp-title"
        >
          <header className={styles.header}>
            <span id="whatsapp-title">WhatsApp</span>
            <button
              ref={schliessenButton}
              type="button"
              className={styles.close}
              aria-label="WhatsApp-Fenster schließen"
              onClick={schliessen}
            >
              ×
            </button>
          </header>

          <div className={styles.content}>
            <ChatNachrichten />

            <a
              className={styles.open}
              href={`https://wa.me/4915568170923?text=${nachricht}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp öffnen <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
