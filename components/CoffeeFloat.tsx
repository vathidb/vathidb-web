import { LuCoffee } from "react-icons/lu";
import { links } from "@/lib/links";

// Always in reach at the bottom-right: a plain link, no third-party script.
export function CoffeeFloat() {
  return (
    <a
      href={links.coffee}
      aria-label="Buy me a coffee"
      title="Buy me a coffee"
      className="fixed right-4 bottom-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-sky px-4 text-small font-medium text-night shadow-lg shadow-night/50 transition duration-200 hover:bg-ice motion-safe:active:scale-96 md:right-6 md:bottom-6 md:px-5"
    >
      <LuCoffee aria-hidden className="size-5" />
      <span className="max-md:hidden">Buy me a coffee</span>
    </a>
  );
}
