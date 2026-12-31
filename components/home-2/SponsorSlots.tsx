"use client";

import type { ReactNode } from "react";
import { LuCoffee, LuMail } from "react-icons/lu";
import { coffee, sponsorMail } from "@/lib/sponsors";
import { button } from "./button";
import { ButtonLink } from "./ButtonLink";
import { SponsorTrack } from "./SponsorTrack";

export function SponsorSlots({ children }: { children: ReactNode }) {
  const open = () => window.location.assign(sponsorMail);

  return (
    <>
      <SponsorTrack onPick={open} />
      <div className="mt-10 flex flex-col gap-8 md:mt-16 md:flex-row md:items-end md:justify-between">
        {children}
        <div className="shaded flex flex-wrap items-center gap-2 md:justify-end">
          <a href={sponsorMail} className={button("solid")}>
            <LuMail aria-hidden className="size-4" />
            Email to sponsor a spot
          </a>
          {coffee ? (
            <ButtonLink href={coffee} label="Buy me a coffee" look="outline" />
          ) : (
            <p className="inline-flex min-h-11 items-center gap-2 px-6 py-4 text-small">
              <LuCoffee aria-hidden className="size-4 text-ice" />
              Buy me a coffee, opening soon
            </p>
          )}
        </div>
      </div>
    </>
  );
}
