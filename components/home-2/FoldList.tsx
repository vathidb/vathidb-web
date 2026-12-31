"use client";

import { type ReactNode, useId, useState } from "react";
import { LuPlus } from "react-icons/lu";

type Props = { items: { title: string; content: ReactNode }[]; start?: number };

// Rows slide open and closed, one at a time.
export function FoldList({ items, start = -1 }: Props) {
  const [open, setOpen] = useState(start);
  const id = useId();

  return (
    <ul>
      {items.map(({ title, content }, index) => {
        const shown = index === open;
        return (
          <li key={title}>
            <h3>
              <button
                type="button"
                aria-expanded={shown}
                aria-controls={`${id}-${index}`}
                onClick={() => setOpen(shown ? -1 : index)}
                className="group -mx-3 flex min-h-14 w-[calc(100%+1.5rem)] cursor-pointer items-center justify-between gap-6 rounded-xl px-3 py-2 text-left text-lead font-normal -outline-offset-3 transition-colors hover:bg-paper/5 lg:min-h-20"
              >
                {title}
                <LuPlus
                  aria-hidden
                  className="size-5 shrink-0 transition-transform duration-400 ease-out group-aria-expanded:rotate-45 motion-reduce:transition-none"
                />
              </button>
            </h3>
            <div
              id={`${id}-${index}`}
              inert={!shown}
              className={`grid transition-[grid-template-rows,opacity] duration-400 ease-out motion-reduce:transition-none ${shown ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden">{content}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
