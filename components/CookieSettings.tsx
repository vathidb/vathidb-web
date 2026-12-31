"use client";

import { openSettingsEvent } from "@/lib/consent";

// Opens the analytics choice again, so a yes can become a no at any time.
export function CookieSettings() {
  return (
    <button
      type="button"
      onClick={() => dispatchEvent(new Event(openSettingsEvent))}
      className="inline-flex min-h-11 cursor-pointer items-center draw-line"
    >
      Cookie Settings
    </button>
  );
}
