import type { ReactNode } from "react";
import { CipherArt } from "./art/CipherArt";
import { GlobeArt } from "./art/GlobeArt";
import { OrbitArt } from "./art/OrbitArt";
import { TreeArt } from "./art/TreeArt";
import { SectionHead } from "./SectionHead";

type Card = { title: string; text: string; art: ReactNode; wide?: string };

// A wide card's drawing runs off its bottom right corner; the classes say where it sits.
const cards: Card[] = [
  {
    title: "Encrypted records",
    text: "A stolen copy can't be read, and a wrong password is refused.",
    art: <CipherArt />,
    wide: "right-[-4rem] bottom-[-6rem] w-[38rem]",
  },
  {
    title: "Check without a password",
    text: "A separate program checks the links, signatures and times.",
    art: <OrbitArt />,
  },
  {
    title: "Prove a single record",
    text: "Show that a record is in the database with a short list of hashes.",
    art: <TreeArt />,
  },
  {
    title: "Spot an older copy",
    text: "An older copy put back in its place is caught, if this computer has opened a newer one.",
    art: <GlobeArt />,
    wide: "right-[-7rem] bottom-[-9rem] w-[40rem]",
  },
];

export function ReadAndCheck() {
  return (
    <section aria-labelledby="read-and-check" data-pose="check" className="page-width">
      <SectionHead
        id="read-and-check"
        title="How your records are protected"
        text="Records are encrypted, and checking them for changes needs no password."
      />
      <ul className="mt-10 grid gap-2.5 md:mt-20 md:grid-cols-3 md:gap-6">
        {cards.map(({ title, text, art, wide }) => (
          <li
            key={title}
            className={`relative flex flex-col overflow-hidden rounded-xl p-6 ring-1 ring-paper/15 ring-inset max-md:min-h-88 md:h-[23rem] md:p-8 ${wide ? "md:col-span-2" : ""}`}
          >
            <h3 className="text-heading">{title}</h3>
            <p className={`mt-2 text-lead text-pretty opacity-70 ${wide ? "md:max-w-[26ch]" : ""}`}>
              {text}
            </p>
            {wide ? (
              <div className={`absolute -z-10 max-md:scale-80 max-md:origin-bottom-right ${wide}`}>
                {art}
              </div>
            ) : (
              <div className="mt-auto flex min-h-0 justify-center md:h-[11.5rem] [&>svg]:h-full">
                {art}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
