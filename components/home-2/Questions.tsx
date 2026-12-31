import { LuCircleHelp } from "react-icons/lu";
import { questions } from "@/data/questions";
import { links } from "@/lib/links";
import { ButtonLink } from "./ButtonLink";
import { FoldList } from "./FoldList";

export function Questions() {
  return (
    <section aria-labelledby="questions" data-pose="questions" className="page-width">
      <div className="relative md:notched [--notch:3.5rem] [--round:0.75rem] lg:[--notch:4.5rem] lg:[--round:1rem]">
        <a
          href={links.threatModel}
          aria-label="Read what it protects against"
          title="Read what it protects against"
          className="absolute top-0 grid size-12 place-items-center rounded-full max-md:right-0 md:left-0 md:rounded-tr-lg bg-night/80 ring-1 ring-paper/20 transition-colors ring-inset hover:bg-text hover:text-night lg:size-15"
        >
          <LuCircleHelp aria-hidden className="size-5 lg:size-7" />
        </a>
        <div className="grid gap-10 md:px-6 md:py-20 lg:grid-cols-[1fr_44%] lg:px-[6.4%] lg:grid-rows-[35rem_auto] lg:gap-0 lg:py-36">
          <h2
            id="questions"
            className="scroll-mt-24 flush-left text-display lg:col-start-1 lg:row-start-1 lg:mt-4 lg:scroll-mt-40"
          >
            Frequently Asked
            <span className="block opacity-75">Questions</span>
          </h2>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <FoldList
              items={questions.map(([title, answer]) => ({
                title,
                content: (
                  <p className="max-w-[60ch] pt-1 pb-5 text-lead text-pretty opacity-80">
                    {answer}
                  </p>
                ),
              }))}
            />
          </div>
          <div className="max-w-[24rem] lg:col-start-1 lg:row-start-1 lg:mb-4 lg:self-end">
            <h3 className="text-heading">Did I miss anything?</h3>
            <p className="mt-3 text-lead">
              <span className="opacity-80">Look in the </span>
              <a href={links.docs} className="text-ice draw-line">
                docs
              </a>
              <span className="opacity-80">, or ask me on GitHub.</span>
            </p>
            <ButtonLink href={links.issues} label="Ask on GitHub" look="outline" className="mt-6" />
          </div>
        </div>
      </div>
    </section>
  );
}
