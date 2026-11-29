"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { navigationItems } from "./navigationItems";

function normalisierePfad(pfad: string): string {
  return pfad.replace(/\/+$/, "") || "/";
}

export function useActiveNavigation() {
  const pathname = usePathname();
  const [abschnitt, setAbschnitt] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;

    let frame: number | undefined;

    function aktualisieren() {
      frame = undefined;

      if (window.scrollY <= 20) {
        setAbschnitt(null);
        return;
      }

      const header = document.querySelector("header");
      const grenze = (header?.getBoundingClientRect().bottom ?? 0) + 60;

      const abschnitte = navigationItems
        .flatMap((item) => {
          const { href } = item;
          if (!href?.startsWith("/#")) return [];

          const element = document.getElementById(href.slice(2));

          return element
            ? [
                {
                  href,
                  top: element.getBoundingClientRect().top,
                },
              ]
            : [];
        })
        .sort((a, b) => a.top - b.top);

      let aktiv: string | null = null;

      for (const item of abschnitte) {
        if (item.top <= grenze) {
          aktiv = item.href;
        }
      }

      setAbschnitt(aktiv);
    }

    function planen() {
      if (frame === undefined) {
        frame = requestAnimationFrame(aktualisieren);
      }
    }

    window.addEventListener("scroll", planen, { passive: true });
    window.addEventListener("resize", planen);
    window.addEventListener("hashchange", planen);

    const beobachter = new ResizeObserver(planen);
    const main = document.querySelector("main");
    const header = document.querySelector("header");

    if (main) beobachter.observe(main);
    if (header) beobachter.observe(header);

    planen();

    return () => {
      window.removeEventListener("scroll", planen);
      window.removeEventListener("resize", planen);
      window.removeEventListener("hashchange", planen);
      beobachter.disconnect();

      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
    };
  }, [pathname]);

  return function istAktiv(href: string): boolean {
    if (href.includes("#")) {
      return pathname === "/" && href === abschnitt;
    }

    return normalisierePfad(href) === normalisierePfad(pathname);
  };
}
