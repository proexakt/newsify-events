import styles from "./SubmitEventButton.module.css";

export function SubmitEventButton() {
  return (
    <a
      href="/veranstaltung-einreichen"
      className={styles.button}
    >
      Veranstaltung einreichen
    </a>
  );
}
