import { Symbol } from "@/components/home-2/Symbol";
import { links } from "@/lib/links";
import { ShieldArt } from "./art/ShieldArt";
import { ButtonLink } from "./ButtonLink";

// A window onto the light: the wide shadow hides the light around the panel.
export function FinalCall() {
  return (
    <section
      aria-labelledby="final-call"
      data-pose="end"
      className="relative flex min-h-[38rem] flex-col justify-between gap-16 rounded-xl p-6 shadow-[0_0_0_100vmax_var(--color-night)] ring-1 ring-paper/15 ring-inset md:min-h-[44rem] md:rounded-2xl md:p-10"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 rounded-[inherit] bg-linear-to-t from-night/95 via-night/80 via-50% to-transparent md:bg-linear-to-tr md:from-night/90 md:via-night/40 md:via-auto md:to-75%"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-2/5 rounded-t-[inherit] bg-linear-to-b from-night from-15% via-night/75 to-transparent"
      />
      <div className="flex items-center justify-between">
        <p className="text-small italic shaded">Free and open source</p>
        <Symbol className="size-10 md:size-13" />
      </div>
      <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="shaded">
          <h2 id="final-call" className="max-w-[14ch] flush-left text-display text-balance">
            Read the code and try it
          </h2>
          <div className="mt-6 flex flex-wrap gap-2">
            <ButtonLink href={links.repo} label="View on GitHub" />
            <ButtonLink href={links.coffee} label="Buy me a coffee" look="outline" />
          </div>
        </div>
        <div className="shaded max-md:hidden">
          <ShieldArt label="Tested against 7 attacks" className="size-32 md:size-40" />
        </div>
      </div>
    </section>
  );
}
