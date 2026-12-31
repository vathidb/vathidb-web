import type { ReactNode } from "react";
import { LuLock } from "react-icons/lu";
import { glowing } from "./Art";

type Props = { x: number; y: number; lit?: boolean; mark?: ReactNode; children?: ReactNode };

// One signed record as a page: a round mark, a title, unreadable lines and a signature.
export function Sheet({ x, y, lit, mark, children }: Props) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="136" height="164" rx="16" className={`fill-night ${lit ? glowing : ""}`} />
      <rect x="8" y="8" width="120" height="148" rx="10" className="fill-paper/5" />
      <circle cx="32" cy="34" r="13" className="fill-night" />
      {mark ?? <LuLock x={25.5} y={27.5} size={13} className="text-paper/70" />}
      <path d="M56 30h52M56 39h32" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M20 68h96M20 86h96M20 104h62"
        strokeWidth="6"
        strokeDasharray="7 5"
        className="stroke-paper/15"
      />
      <path
        d="M20 138c7-14 11-14 10-3s8 3 12-3 6 6 12 2h16"
        strokeLinecap="round"
        className="stroke-ice/70"
      />
      {children}
    </g>
  );
}
