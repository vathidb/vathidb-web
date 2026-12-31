import { links } from "@/lib/links";
import { ButtonLink } from "./ButtonLink";
import { HeroLight } from "./HeroLight";
import { SponsorPanel } from "./SponsorPanel";

export function Hero() {
  return (
    <section aria-labelledby="title" data-pose="hero" className="relative isolate">
      <div className="page-width flex min-h-svh flex-col pt-32 pb-20 md:justify-center md:pt-20">
        <div className="grid items-center gap-6 md:gap-10 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-x-16">
          <HeroLight>
            <h1 id="title" className="max-w-[14ch] flush-left text-display text-balance">
              An encrypted database that catches tampering
            </h1>
            <p className="mt-3 max-w-[40ch] text-lead text-pretty">
              Your records are encrypted and signed. If someone edits the file without your keys,
              the next check finds it.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <ButtonLink href={links.repo} label="View on GitHub" />
              <ButtonLink href={links.coffee} label="Buy me a coffee" look="outline" />
            </div>
          </HeroLight>
          <SponsorPanel />
        </div>
      </div>
    </section>
  );
}
