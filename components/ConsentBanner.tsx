"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { consentKey, grantedEvent, openSettingsEvent, type Choice } from "@/lib/consent";
import { button } from "./button";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function save(choice: Choice) {
  const before = localStorage.getItem(consentKey);
  localStorage.setItem(consentKey, choice);
  if (choice === "granted") {
    window.gtag?.("consent", "update", { analytics_storage: "granted" });
    window.dataLayer?.push({ event: grantedEvent });
  } else if (before === "granted") {
    // Tools already running stop only when the page loads again without them.
    window.gtag?.("consent", "update", { analytics_storage: "denied" });
    location.reload();
  }
}

// Asks once, before any analytics tool runs; the footer can open it again.
export function ConsentBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    if (!localStorage.getItem(consentKey)) show();
    addEventListener(openSettingsEvent, show);
    return () => removeEventListener(openSettingsEvent, show);
  }, []);

  if (!open) return null;
  const pick = (choice: Choice) => () => {
    save(choice);
    setOpen(false);
  };

  return (
    <section
      aria-label="Analytics choice"
      className="fixed inset-x-3 bottom-3 z-60 max-w-md bg-night p-5 text-small ring-1 ring-paper/20 md:bottom-6 md:left-6"
    >
      <p>
        Can we count visits to improve this site? Analytics only starts if you say yes, with text
        and form fields hidden from recordings. Your choice stays in this browser.{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          Privacy and cookies
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={pick("granted")} className={button("solid")}>
          Allow analytics
        </button>
        <button type="button" onClick={pick("denied")} className={button("outline")}>
          No thanks
        </button>
      </div>
    </section>
  );
}
