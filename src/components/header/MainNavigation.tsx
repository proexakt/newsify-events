"use client";

import styles from "./MainNavigation.module.css";
import Image from "next/image";
import Link from "next/link";
import { navigationItems } from "./navigationItems";
import { useActiveNavigation } from "./useActiveNavigation";
import { useRef, useState } from "react";

export function MainNavigation() {
  const istAktiv = useActiveNavigation();
  const [orteOffen, setOrteOffen] = useState(false);
  const orteButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <nav aria-label="Hauptnavigation" className={styles.navigation}>
      <div className={styles.scrollArea}>
        <ul className={styles.menuList}>
          {navigationItems.map((item) => (
            <li
              key={item.href ?? item.label}
              onKeyDown={(event) => {
                if (!item.subItems || !orteOffen || event.key !== "Escape")
                  return;

                event.preventDefault();
                setOrteOffen(false);
                orteButtonRef.current?.focus();
              }}
              onBlur={(event) => {
                if (!item.subItems) return;

                const next = event.relatedTarget;
                if (
                  !(next instanceof Node) ||
                  !event.currentTarget.contains(next)
                ) {
                  setOrteOffen(false);
                }
              }}
              className={`${styles.menuItem} ${
                item.subItems ? styles.locationItem : ""
              } ${
                (item.href !== undefined
                  ? istAktiv(item.href)
                  : item.subItems.some((subItem) => istAktiv(subItem.href)))
                  ? styles.active
                  : ""
              }`}
            >
              {item.href !== undefined ? (
                <Link
                  href={item.href}
                  className={styles.menuLink}
                  aria-current={
                    istAktiv(item.href)
                      ? item.href.includes("#")
                        ? "location"
                        : "page"
                      : undefined
                  }
                >
                  <Image
                    src={item.icon}
                    alt=""
                    className={styles.menuIcon}
                    width={52}
                    height={52}
                    unoptimized
                  />
                  <span className={styles.menuLabel}>{item.label}</span>
                </Link>
              ) : (
                <button
                  ref={orteButtonRef}
                  type="button"
                  className={`${styles.menuLink} ${styles.subMenuToggle}`}
                  aria-expanded={orteOffen}
                  aria-controls="desktop-orte-submenu"
                  onClick={() => setOrteOffen((offen) => !offen)}
                >
                  <Image
                    src={item.icon}
                    alt=""
                    className={styles.menuIcon}
                    width={52}
                    height={52}
                    unoptimized
                  />
                  <span className={`${styles.menuLabel} ${styles.toggleLabel}`}>
                    {item.label}
                    <span className={styles.chevron} aria-hidden="true" />
                  </span>
                </button>
              )}

              {item.subItems && (
                <ul
                  id="desktop-orte-submenu"
                  className={styles.subMenu}
                  hidden={!orteOffen}
                >
                  {item.subItems.map((subItem) => (
                    <li key={subItem.href}>
                      <Link
                        href={subItem.href}
                        className={`${styles.subMenuLink} ${
                          istAktiv(subItem.href) ? styles.activeSubMenu : ""
                        }`}
                        aria-current={
                          istAktiv(subItem.href) ? "page" : undefined
                        }
                      >
                        {subItem.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
