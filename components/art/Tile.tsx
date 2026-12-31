import type { ReactNode } from "react";
import { glowing } from "./Art";

type Props = {
  x: number;
  y: number;
  width?: number;
  height?: number;
  lit?: boolean;
  children?: ReactNode;
};

// A key-shaped tile; a lit one glows and has a second edge inside.
export function Tile({ x, y, width = 44, height = 44, lit, children }: Props) {
  return (
    <g transform={`translate(${x} ${y})`} className={lit ? "text-paper" : ""}>
      <rect
        width={width}
        height={height}
        rx="10"
        className={`fill-night/60 ${lit ? glowing : ""}`}
      />
      {lit && (
        <rect
          x="5"
          y="5"
          width={width - 10}
          height={height - 10}
          rx="7"
          className="fill-night stroke-sky/50"
        />
      )}
      {children}
    </g>
  );
}
