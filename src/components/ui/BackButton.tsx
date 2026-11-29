"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

type BackButtonProps = {
  className?: string;
};

type WindowWithNavigation = Window & {
  navigation?: EventTarget & { canGoBack: boolean };
};

function getNavigation() {
  return (window as WindowWithNavigation).navigation;
}

function canGoBack() {
  return getNavigation()?.canGoBack ?? window.history.length > 1;
}

function subscribe(onChange: () => void) {
  const navigation = getNavigation();

  navigation?.addEventListener("currententrychange", onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener("pageshow", onChange);

  return () => {
    navigation?.removeEventListener("currententrychange", onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

function getServerSnapshot() {
  return false;
}

export function BackButton({ className }: BackButtonProps) {
  const hasPreviousPage = useSyncExternalStore(
    subscribe,
    canGoBack,
    getServerSnapshot
  );

  if (!hasPreviousPage) {
    return (
      <Link href="/" className={className}>
        Zum Veranstaltungskalender
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={() => window.history.back()}
    >
      <span aria-hidden="true">‹ </span>Zurück
    </button>
  );
}
