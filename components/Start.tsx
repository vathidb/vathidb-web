import { links } from "@/lib/links";
import { pageLinks } from "./pageLinks";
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
          <nav aria-label="Main pages" className="mt-6 text-small md:mt-8">
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {[...pageLinks, { label: "GitHub", href: links.repo }].map(({ label, href }) => (
                <li key={label}>
                  <a href={href} className="inline-flex min-h-11 items-center draw-line">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <StartWays />
      </div>
    </section>
  );
}
