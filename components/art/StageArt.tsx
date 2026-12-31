import type { ReactNode } from "react";

const dots = Array.from({ length: 23 * 17 }, (_, index) => ({
  x: (index % 23) * 26 - 26,
  y: Math.floor(index / 23) * 26 + 2,
}));

// The attack drawings share this canvas, so everything in them keeps one scale.
export function StageArt({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 520 420"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden
      className="absolute inset-0 size-full text-paper/25 mask-l-from-80%"
    >
      <g className="fill-paper/20 stroke-none">
        {dots.map(({ x, y }) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r="0.9" />
        ))}
      </g>
      {children}
    </svg>
  );
}
