import Link from "next/link";
import styles from "./Pagination.module.css";

type PaginationProps = {
  aktuelleSeite: number;
  gesamtseiten: number;
  basisPfad: string;
  parameter?: Record<string, string>;
};

export function Pagination({
  aktuelleSeite,
  gesamtseiten,
  basisPfad,
  parameter = {},
}: PaginationProps) {
  if (gesamtseiten <= 1) return null;

  function seitenLink(seite: number) {
    const suchparameter = new URLSearchParams(parameter);

    if (seite > 1) {
      suchparameter.set("seite", String(seite));
    } else {
      suchparameter.delete("seite");
    }

    const query = suchparameter.toString();

    const url = query ? `${basisPfad}?${query}` : basisPfad;
    return `${url}#event-results-title`;
  }

  const seiten = [
    ...new Set([
      1,
      aktuelleSeite - 1,
      aktuelleSeite,
      aktuelleSeite + 1,
      gesamtseiten,
    ]),
  ]
    .filter((seite) => seite >= 1 && seite <= gesamtseiten)
    .sort((a, b) => a - b);

  return (
    <nav aria-label="Veranstaltungsseiten">
      <ul className={styles.list}>
        {aktuelleSeite > 1 && (
          <li>
            <Link href={seitenLink(aktuelleSeite - 1)}>‹ Zurück</Link>
          </li>
        )}

        {seiten.map((seite, index) => (
          <li key={seite} className={styles.entry}>
            {index > 0 && seite - seiten[index - 1] > 1 && (
              <span className={styles.ellipsis} aria-hidden="true">
                …
              </span>
            )}

            {seite === aktuelleSeite ? (
              <span
                className={styles.active}
                aria-current="page"
                aria-label={`Seite ${seite}`}
              >
                {seite}
              </span>
            ) : (
              <Link href={seitenLink(seite)} aria-label={`Seite ${seite}`}>
                {seite}
              </Link>
            )}
          </li>
        ))}

        {aktuelleSeite < gesamtseiten && (
          <li>
            <Link href={seitenLink(aktuelleSeite + 1)}>Weiter ›</Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
