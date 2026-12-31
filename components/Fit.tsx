import { LuCheck, LuLink, LuSignature } from "react-icons/lu";
import { Paper } from "./Paper";

const row = "flex items-center justify-between gap-4 border-t border-paper/15 py-3";

export function Fit() {
  return (
    <section aria-labelledby="fit" data-pose="fit" className="page-width">
      <div className="shaded">
        <h2 id="fit" className="scroll-mt-16 text-lead opacity-70">
          Where it fits
        </h2>
        <p className="mt-3 max-w-[20ch] flush-left text-display text-balance">
          For records that must not change{" "}
          <span className="opacity-65">without anyone noticing</span>
        </p>
      </div>
      {/* Phones swipe sideways through the sheets. */}
      <ul className="relative mt-6 grid max-md:-mx-gutter max-md:snap-x max-md:scroll-px-gutter max-md:auto-cols-[78%] max-md:grid-flow-col max-md:gap-3 max-md:overflow-x-auto max-md:px-gutter max-md:py-4 max-md:[scrollbar-width:none] md:mt-20 md:grid-cols-3">
        <Paper
          title="Audit logs"
          text="Each new record is signed and linked to the one before it."
          className="max-md:-rotate-1 md:-rotate-3"
        >
          {[3, 2, 1].map((record) => (
            <p key={record} className={row}>
              Record {record}
              <span className="flex gap-2.5">
                <LuSignature aria-label="Signed" className="size-5" />
                <LuLink aria-label="Linked" className="size-5" />
              </span>
            </p>
          ))}
        </Paper>
        <Paper
          title="Evidence"
          text="Show that a record is in the database with a short list of hashes."
          className="max-md:rotate-1 md:z-1 md:translate-y-6 md:rotate-1"
        >
          {["7c1e 90ab", "e25f 4d08"].map((hash) => (
            <p key={hash} className={row}>
              Hash <span className="opacity-75">{hash}</span>
            </p>
          ))}
          <p className={row}>
            Record 2 is in the database <LuCheck aria-hidden className="size-5" />
          </p>
        </Paper>
        <Paper
          title="Records of who changed what"
          text="If someone edits a record without your keys, the next check finds it."
          className="max-md:-rotate-1 md:rotate-3"
        >
          <p className={row}>
            Saved by Pooja <span>Total 400</span>
          </p>
          <p className={row}>
            Edited without the keys
            <span className="line-through decoration-correction decoration-2">Total 900</span>
          </p>
        </Paper>
      </ul>
    </section>
  );
}
