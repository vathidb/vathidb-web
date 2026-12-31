import Image from "next/image";
import { LuArrowRight, LuPlus } from "react-icons/lu";
import { sponsorMail, tracked, type Sponsor } from "@/lib/sponsors";

// Compact on phones, roomier from tablets up.
const cell =
  "flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-paper/5 sm:gap-4 sm:px-5 sm:py-3.5";
const mark = "size-8 shrink-0 rounded-lg sm:size-10";
const name = "block text-small leading-snug font-medium sm:text-lead";
const note = "mt-0.5 block text-small leading-snug opacity-65 sm:mt-1";
const arrow = "size-4 shrink-0 opacity-50";

// One spot in the sponsor panel: a sponsor's card, or an open spot that invites one.
export function SponsorCell({ sponsor }: { sponsor: Sponsor | null }) {
  if (!sponsor)
    return (
      <a href={sponsorMail} className={cell}>
        <span className={`${mark} relative grid place-items-center text-sky`}>
          <svg aria-hidden className="absolute inset-0 size-full overflow-visible">
            <rect
              x="0.5"
              y="0.5"
              width="calc(100% - 1px)"
              height="calc(100% - 1px)"
              rx="7"
              fill="none"
              stroke="currentColor"
              strokeDasharray="2 3"
            />
          </svg>
          <LuPlus aria-hidden className="size-4 sm:size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={name}>Your brand here</span>
          <span className={note}>This spot is open · Email me</span>
        </span>
        <LuArrowRight aria-hidden className={arrow} />
      </a>
    );
  return (
    <a href={tracked(sponsor.href)} rel="noopener noreferrer sponsored" className={cell}>
      <Image
        src={sponsor.logo}
        alt=""
        width={48}
        height={48}
        className={`${mark} object-contain`}
      />
      <span className="min-w-0 flex-1">
        <span className={name}>{sponsor.name}</span>
        <span className={note}>{sponsor.tagline}</span>
      </span>
      <LuArrowRight aria-hidden className={arrow} />
    </a>
  );
}
