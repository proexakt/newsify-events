"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./MobileSearch.module.css";

export function MobileSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function schliessen() {
    setIsOpen(false);

    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }

  useEffect(() => {
    if (!isOpen) return;

    inputRef.current?.focus();

    function behandleTaste(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);

        requestAnimationFrame(() => {
          triggerRef.current?.focus();
        });

        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const fokussierbareElemente = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );

      const erstesElement = fokussierbareElemente[0];
      const letztesElement =
        fokussierbareElemente[fokussierbareElemente.length - 1];

      if (!erstesElement || !letztesElement) return;

      if (event.shiftKey && document.activeElement === erstesElement) {
        event.preventDefault();
        letztesElement.focus();
      } else if (!event.shiftKey && document.activeElement === letztesElement) {
        event.preventDefault();
        erstesElement.focus();
      }
    }

    document.addEventListener("keydown", behandleTaste);

    return () => {
      document.removeEventListener("keydown", behandleTaste);
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.searchButton}
        aria-label="Suche öffnen"
        aria-expanded={isOpen}
        aria-controls="mobile-search-dialog"
        onClick={() => setIsOpen(true)}
      >
        <span className={styles.searchIcon} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          ref={dialogRef}
          id="mobile-search-dialog"
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label="Nachrichten durchsuchen"
        >
          <div className={styles.modal}>
            <button
              type="button"
              className={styles.closeButton}
              aria-label="Suche schließen"
              onClick={schliessen}
            >
              ×
            </button>

            <form
              action="/suche/"
              method="get"
              className={styles.searchForm}
              role="search"
            >
              <input
                ref={inputRef}
                type="search"
                name="s"
                className={styles.searchInput}
                aria-label="Nachrichten durchsuchen"
                placeholder="Geben Sie min. 3 Zeichen ein"
                minLength={3}
                maxLength={100}
                required
              />

              <button type="submit" className={styles.submitButton}>
                Suchen
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
