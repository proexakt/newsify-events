import Image from "next/image";
import Link from "next/link";

import { SiteFooter } from "@/components/footer/SiteFooter";
import { SiteHeader } from "@/components/header/SiteHeader";

import styles from "./not-found.module.css";

export default function EventNotFound() {
  return (
    <>
      <SiteHeader />

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <div className={styles.imageWrapper}>
          <Image
            src="/images/branding/icons/Icons_Newsify_Veranstaltung.svg"
            alt=""
            width={220}
            height={220}
            priority
            className={styles.image}
          />

          <span className={styles.questionMark} aria-hidden="true">
            ?
          </span>
        </div>

        <p className={styles.code}>404</p>

        <h1>Hier ist heute nichts los!</h1>

        <p className={styles.text}>
          Dieses Event hat sich wohl heimlich aus dem Kalender geschlichen.
          Vielleicht findest du auf der Startseite einen würdigen Ersatz.
        </p>

        <Link href="/" className={styles.link}>
          Andere Veranstaltungen entdecken
        </Link>
      </main>

      <SiteFooter />
    </>
  );
}
