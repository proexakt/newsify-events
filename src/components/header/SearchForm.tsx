import styles from "./SearchForm.module.css";

export function SearchForm() {
  return (
    <form
      action="/suche/"
      method="get"
      className={styles.searchForm}
      role="search"
    >
      <input
        type="search"
        name="s"
        className={styles.searchInput}
        aria-label="Nachrichten durchsuchen"
        placeholder="Suche startet mit min. 3 Buchstaben"
        minLength={3}
        maxLength={100}
        required
      />

      <button type="submit" className={styles.searchButton}>
        Suchen
      </button>
    </form>
  );
}
