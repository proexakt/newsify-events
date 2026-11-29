import { navigationItems } from "./navigationItems";
import styles from "./LocationMenu.module.css";
import Link from "next/link";

export function LocationMenu() {
  const locationItems =
    navigationItems.find((item) => item.subItems)?.subItems ?? [];

  return (
    <details className={styles.locationMenu}>
      <summary className={styles.menuButton} aria-label="Ortsmenü">
        <span className={styles.hamburgerIcon} aria-hidden="true">
          ☰
        </span>
        <span className={styles.closeIcon} aria-hidden="true">
          ×
        </span>
      </summary>

      <ul className={styles.locationList}>
        {locationItems.map((location) => (
          <li key={location.href}>
            <Link href={location.href} className={styles.locationLink}>
              {location.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
