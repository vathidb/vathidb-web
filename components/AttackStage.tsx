"use client";

import { useState } from "react";
import { EditArt } from "./art/EditArt";
import { FlipArt } from "./art/FlipArt";
import { RollbackArt } from "./art/RollbackArt";
import { SwapArt } from "./art/SwapArt";
import { TurnLine } from "./TurnLine";

// What `cargo run --release --example break_it` does to a database.
const attacks = [
  {
    title: "Flip one bit",
    text: "3 attacks: near the start, in the middle and near the end of the file.",
    Art: FlipArt,
  },
  {
    title: "Edit a record",
    text: "Change a record and fix its checksums to match.",
    Art: EditArt,
  },
  { title: "Swap the file", text: "Put another database in its place.", Art: SwapArt },
  {
    title: "Roll back the file",
    text: "2 attacks: restore an older copy, or delete the end of the file.",
    Art: RollbackArt,
  },
];

// One attack at a time, moving on by itself: beside a list on wide screens, under 1 2 3 4 on phones.
export function AttackStage() {
  const [open, setOpen] = useState(0);
  // A tap on a number stops the turns on phones.
  const [held, setHeld] = useState(false);
  const next = () => setOpen((open + 1) % attacks.length);

  return (
    <div className="group relative mt-10 overflow-hidden rounded-2xl bg-night/80 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-paper/15 after:ring-inset max-md:bg-night md:mt-20">
      <div className="flex gap-3 px-6 pt-3 md:hidden">
        {attacks.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            aria-label={`${index + 1}. ${title}`}
            aria-pressed={index === open}
            onClick={() => {
              setOpen(index);
              setHeld(true);
            }}
            className="flex-1 cursor-pointer text-left text-lead"
          >
            <span className={`flex min-h-11 items-center ${index === open ? "" : "opacity-60"}`}>
              {index + 1}
            </span>
            <span aria-hidden className="block h-px bg-paper/20">
              {index === open && <TurnLine onEnd={next} held={held} />}
            </span>
          </button>
        ))}
      </div>
      <ul className="flex flex-col md:min-h-[38rem] md:px-10 md:py-6">
        {attacks.map(({ title, text, Art }, index) => (
          <li
            key={title}
            onPointerEnter={() => setOpen(index)}
            onClick={() => setOpen(index)}
            className={`flex flex-col max-md:flex-col-reverse md:w-[36%] md:grow md:cursor-pointer ${index === open ? "" : "max-md:hidden"}`}
          >
            <div className="max-md:min-h-32 max-md:px-6 max-md:pt-2 max-md:pb-6 md:my-auto md:py-5">
              <h3 className="text-heading">
                <button
                  type="button"
                  onFocus={() => setOpen(index)}
                  className="cursor-[inherit] rounded-sm text-left"
                >
                  {title}
                </button>
              </h3>
              <p className="mt-2 max-w-[38ch] text-lead text-pretty opacity-60">{text}</p>
            </div>
            <div
              aria-hidden
              className={`h-px max-md:hidden ${index < attacks.length - 1 || index === open ? "bg-paper/15" : ""}`}
            >
              {index === open && <TurnLine onEnd={next} />}
            </div>
            <div
              className={`relative aspect-5/4 overflow-hidden transition duration-500 motion-reduce:transition-none md:pointer-events-none md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[56%] ${index === open ? "" : "md:invisible md:opacity-0"}`}
            >
              <Art key={String(index === open)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
