import { StartWays } from "./StartWays";

export function Start() {
  return (
    <section aria-labelledby="get-started" data-pose="start" className="page-width">
      <div className="grid gap-10 shaded md:grid-cols-[1fr_62%]">
        <div>
          <h2 id="get-started" className="scroll-mt-16 flush-left text-display">
            Get started
          </h2>
          <p className="mt-3 max-w-[28ch] text-lead text-pretty opacity-80 md:mt-4">
            Free and open source, under the MIT or Apache 2.0 license.
          </p>
        </div>
        <StartWays />
      </div>
    </section>
  );
}
