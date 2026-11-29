"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./SiteHeader.module.css";
import { MainNavigation } from "./MainNavigation";
import { LocationMenu } from "./LocationMenu";

export function SiteHeader() {
  const [kompakt, setKompakt] = useState(false);

  useEffect(() => {
    function aktualisiereHeader() {
      setKompakt(window.scrollY > 40);
    }

    aktualisiereHeader();

    window.addEventListener("scroll", aktualisiereHeader, { passive: true });

    return () => {
      window.removeEventListener("scroll", aktualisiereHeader);
    };
  }, []);

  return (
    <header className={`${styles.header} ${kompakt ? styles.compact : ""}`}>
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <Link
            href="https://newsify-nds.de"
            aria-label="Zur Newsify NDS-Startseite"
            className={styles.logoLink}
          >
            <Image
              src="/images/branding/newsify-logo.svg"
              alt="Newsify NDS"
              width={231}
              height={101}
              unoptimized
              loading="eager"
              className={styles.logo}
            />
          </Link>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <LocationMenu />
      </div>

      <MainNavigation />
    </header>
  );
}
