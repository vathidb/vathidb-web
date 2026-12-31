"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { LuFileLock2, LuKeyRound, LuRotateCcw, LuZap } from "react-icons/lu";
import { cells, demoCell, grouped, sectionOf, sections } from "@/lib/fileMap";
import { button } from "./button";
import { ByteSquare } from "./ByteSquare";

// The real sample file on a screen: pick a byte and see what the real check said.
export function FileDemo() {
  const [changed, setChanged] = useState<number | null>(null);
  const [focused, setFocused] = useState(demoCell);
  const grid = useRef<HTMLDivElement>(null);
  const cell = changed === null ? null : cells[changed];
  const hurt = cell ? sectionOf(cell.offset) : -1;

  function change(index: number) {
    setChanged(index);
    setFocused(index);
  }

  function move(event: KeyboardEvent) {
    if (!grid.current) return;
    const columns = getComputedStyle(grid.current).gridTemplateColumns.split(" ").length;
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns,
      ArrowDown: columns,
    };
    const next = focused + steps[event.key];
    if (!(next >= 0 && next < cells.length)) return;
    event.preventDefault();
    setFocused(next);
    (grid.current.children[next] as HTMLElement).focus();
  }

  return (
    <div className="mt-10 rounded-xl bg-night/20 p-1.5 text-left ring-1 ring-paper/10 backdrop-blur-[10px] ring-inset md:mt-6 md:rounded-[2rem] md:p-2.5">
      <div className="rounded-lg bg-night/75 md:grid md:grid-cols-[12.5rem_1fr] lg:grid-cols-[20rem_1fr] md:rounded-3xl">
        <div className="border-paper/10 p-5 max-md:border-b md:border-r md:p-6">
          <p className="text-small font-medium">invoices.vathidb</p>
          <ul className="mt-6 grid gap-1 text-small max-md:hidden">
            {sections.map(({ name }, index) => (
              <li key={name} className="flex min-h-9 items-center gap-2.5">
                {index === 0 ? (
                  <LuKeyRound aria-hidden className="size-4 shrink-0" />
                ) : (
                  <LuFileLock2 aria-hidden className="size-4 shrink-0" />
                )}
                {name}
                {index === hurt && (
                  <span className="ml-auto rounded-full bg-correction px-2 text-night">1</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <p
              role="status"
              className="min-h-[5.2em] max-w-[60ch] flex-1 basis-64 text-small text-pretty md:min-h-[2.6em]"
            >
              {cell ? (
                <>
                  <strong className="font-medium">Caught.</strong> You changed byte{" "}
                  {grouped(cell.offset)}, and the check says “log file is corrupt at byte{" "}
                  {cell.corruptAt}”. Red marks the damaged part.
                </>
              ) : (
                <>
                  <strong className="font-medium">Try to change it.</strong> Each square is a byte
                  from a real file holding three invoices. Pick one, and see what the check said.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => (cell ? setChanged(null) : change(demoCell))}
              className={button("solid")}
            >
              {cell ? <LuRotateCcw aria-hidden /> : <LuZap aria-hidden />}
              {cell ? "Put it back" : "Change one byte"}
            </button>
          </div>
          <div
            ref={grid}
            role="group"
            aria-label="Bytes of the file. Use the arrow keys to move between them."
            onKeyDown={move}
            className="mt-5 grid grid-cols-14 gap-1 md:grid-cols-28"
          >
            {cells.map((item, i) => (
              <ByteSquare
                key={item.offset}
                cell={item}
                changed={i === changed}
                damaged={item.corruptAt === cell?.corruptAt}
                delay={changed === null ? 0 : Math.abs(i - changed) * 8}
                tabbable={i === focused}
                onPick={() => change(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
