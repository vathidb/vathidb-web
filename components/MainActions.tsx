import { links } from "@/lib/links";
import { ButtonLink } from "./ButtonLink";

// The two main calls to action, shared by the hero and the final call.
export function MainActions({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <ButtonLink href={links.repo} label="View on GitHub" />
      <ButtonLink href={links.coffee} label="Buy me a coffee" look="outline" />
    </div>
  );
}
