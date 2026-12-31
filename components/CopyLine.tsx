"use client";

import { LuCheck, LuCopy } from "react-icons/lu";
import { useCopy } from "./useCopy";

// A command or a password with a button that copies it.
export function CopyLine({ text, label }: { text: string; label: string }) {
  const { copied, copy } = useCopy(text);
  const Icon = copied ? LuCheck : LuCopy;

  return (
    <div className="flex items-center justify-between gap-4 border border-paper/25 bg-night/80 py-2 pr-2 pl-5 md:pl-8">
      <p className="text-lead wrap-anywhere md:text-heading">{text}</p>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : label}
        className="grid size-12 shrink-0 cursor-pointer place-items-center transition-colors hover:bg-text hover:text-night md:size-16"
      >
        <Icon aria-hidden className="size-5 md:size-6" />
      </button>
    </div>
  );
}
