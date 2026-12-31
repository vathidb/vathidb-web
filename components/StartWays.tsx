"use client";

import { type KeyboardEvent, useState } from "react";
import { links } from "@/lib/links";
import { ButtonLink } from "./ButtonLink";
import { CheckList } from "./CheckList";
import { CopyLine } from "./CopyLine";

const ways = [
  {
    title: "Command line",
    text: "Work with a database from your terminal. This command checks one.",
    line: "cargo run --bin vathidb -- verify db",
    copy: "Copy the command",
    items: ["Save and find documents", "Verify a file", "Back up and test the backup"],
    link: { label: "See the commands", href: links.commands },
  },
  {
    title: "Sample file",
    text: "A real database file with three invoices, 18.8 KB. This is its password.",
    line: "sample-file-open-to-all-742",
    copy: "Copy the password",
    items: ["Open it and verify it", "Change any byte", "Verify it again"],
    link: { label: "Download the sample", href: links.sample, download: true },
  },
  {
    title: "Your app",
    text: "Add it to a Rust project as a library. This line reads a document.",
    line: 'let doc = db.get_doc("people", "pooja")?;',
    copy: "Copy the code",
    items: ["Filter, join and sort documents", "Search text", "Read data as it was earlier"],
    link: { label: "See the example", href: links.start },
  },
];

// The three titles are tabs. Arrow keys move between them.
export function StartWays() {
  const [open, setOpen] = useState(0);

  function step(event: KeyboardEvent<HTMLDivElement>) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    const next = (open + by + ways.length) % ways.length;
    setOpen(next);
    (event.currentTarget.children[next] as HTMLElement).focus();
  }

  return (
    <div className="min-w-0">
      <div
        role="tablist"
        aria-labelledby="get-started"
        onKeyDown={step}
        className="flex border-b border-paper/20"
      >
        {ways.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            role="tab"
            id={`way-${index}`}
            aria-selected={index === open}
            aria-controls={`way-panel-${index}`}
            tabIndex={index === open ? 0 : -1}
            onClick={() => setOpen(index)}
            className="-mb-px min-h-11 flex-auto pr-3 md:flex-1 cursor-pointer border-b border-transparent pb-3 text-left text-lead whitespace-nowrap text-paper/65 transition-colors duration-300 hover:text-paper aria-selected:border-paper aria-selected:text-paper md:pb-4 md:text-heading"
          >
            {title}
          </button>
        ))}
      </div>
      <div className="mt-6 grid md:mt-8">
        {ways.map(({ title, text, line, copy, items, link }, index) => (
          <div
            key={title}
            role="tabpanel"
            id={`way-panel-${index}`}
            aria-labelledby={`way-${index}`}
            inert={index !== open}
            className={`col-start-1 row-start-1 transition duration-400 motion-reduce:transition-none ${index === open ? "" : "translate-y-2 opacity-0"}`}
          >
            <CopyLine text={line} label={copy} />
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <p className="max-w-[32ch] text-lead text-pretty">{text}</p>
              <CheckList items={items} />
            </div>
            <ButtonLink {...link} className="mt-8 md:mt-10" />
          </div>
        ))}
      </div>
    </div>
  );
}
