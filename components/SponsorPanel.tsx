import { spots } from "@/lib/sponsors";
import { SponsorCell } from "./SponsorCell";

const line = "border-paper/15";

// The hero's sponsor panel: spots stacked one per row, sponsors first.
export function SponsorPanel({ className = "" }: { className?: string }) {
  return (
    <aside
      aria-label="Sponsors"
      className={`overflow-hidden rounded-xl bg-night/80 ring-1 ring-paper/15 backdrop-blur-md ring-inset ${className}`}
    >
      <p
        className={`border-b ${line} px-3 py-2 text-small tracking-wide uppercase opacity-65 sm:px-5 sm:py-2.5`}
      >
        Supported by
      </p>
      <ul>
        {spots.map((sponsor, index) => (
          <li key={index} className={`${line} not-last:border-b`}>
            <SponsorCell sponsor={sponsor} />
          </li>
        ))}
      </ul>
    </aside>
  );
}
