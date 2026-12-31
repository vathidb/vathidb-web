"use client";

import { LuCheck, LuCopy } from "react-icons/lu";
import { useCopy } from "../useCopy";

// A code sample with its language and a copy button.
export function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const { copied, copy } = useCopy(code);
  const Icon = copied ? LuCheck : LuCopy;
  return (
    <div className="mt-5 border border-paper/15 bg-paper/4">
      <div className="flex items-center justify-between border-b border-paper/10 pl-4 text-small">
        <span className="opacity-60">{lang ?? "text"}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy the code"}
          className="grid size-10 cursor-pointer place-items-center transition-colors hover:bg-text hover:text-night"
        >
          <Icon aria-hidden className="size-4" />
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-small leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
