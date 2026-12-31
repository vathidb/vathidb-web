"use client";

import { useEffect, useRef, useState } from "react";
import { LuMenu, LuX } from "react-icons/lu";
import { links } from "@/lib/links";
import { ButtonLink } from "./ButtonLink";
import { pageLinks } from "./pageLinks";

// On small screens the page links fill the whole screen behind one button. Escape closes them.
export function Menu() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const Icon = open ? LuX : LuMenu;

  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={button}
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
        className="relative z-1 -mr-3 grid size-12 cursor-pointer place-items-center"
      >
        <Icon aria-hidden className="size-6" />
      </button>
      <div
        id="menu"
        inert={!open}
        className={`fixed inset-0 flex h-dvh flex-col overflow-y-auto bg-night px-gutter pt-28 pb-8 transition-[opacity,visibility] duration-300 motion-reduce:transition-none ${open ? "" : "invisible opacity-0"}`}
      >
        <ul className="text-lead">
          {pageLinks.map(({ label, href }) => (
            <li key={label}>
              <a href={href} onClick={() => setOpen(false)} className="flex min-h-14 items-center">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink href={links.repo} label="GitHub" />
          <ButtonLink href={links.coffee} label="Buy me a coffee" look="outline" />
        </div>
      </div>
    </div>
  );
}
