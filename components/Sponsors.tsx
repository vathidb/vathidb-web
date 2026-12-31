import { SponsorSlots } from "./SponsorSlots";

export function Sponsors() {
  return (
    <section aria-labelledby="sponsors" data-pose="sponsors" className="page-width">
      <SponsorSlots>
        <div className="shaded">
          <h2 id="sponsors" className="scroll-mt-80 flush-left text-display">
            Sponsors
          </h2>
          <p className="mt-3 max-w-[40ch] text-lead text-pretty">
            Add your logo and support an open source database.
          </p>
        </div>
      </SponsorSlots>
    </section>
  );
}
