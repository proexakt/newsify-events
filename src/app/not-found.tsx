import Image from "next/image";
import Link from "next/link";

import { SiteFooter } from "@/components/footer/SiteFooter";
import { SiteHeader } from "@/components/header/SiteHeader";

import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <>
      <SiteHeader />

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <div className={styles.imageWrapper}>
          <Image
            src="/images/branding/icons/Icons_Newsify_Home.svg"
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

        <h1>Diese Seite macht gerade blau!</h1>

        <p className={styles.text}>
          Entweder ist sie umgezogen, im Urlaub oder sie hat sich einfach
          verlaufen. Auf der Startseite findest du bestimmt wieder auf den
          richtigen Weg.
        </p>

        <Link href="/" className={styles.link}>
          Zurück zur Startseite
        </Link>
      </main>

      <SiteFooter />
    </>
  );
}
