"use client";

export function BackButton({ className }: { className?: string }) {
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
