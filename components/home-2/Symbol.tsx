import { useId } from "react";

// The lattice mark: eight tiles around a centre, turned 45 degrees.
const ring = [
  [17, 17],
  [40, 17],
  [63, 17],
  [63, 40],
  [63, 63],
  [40, 63],
  [17, 63],
  [17, 40],
];

const tile = (x: number, y: number, s: number, r: number) =>
  `M${x + r} ${y}H${x + s - r}A${r} ${r} 0 0 1 ${x + s} ${y + r}V${y + s - r}A${r} ${r} 0 0 1 ${x + s - r} ${y + s}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + s - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

export function Symbol({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="6 6 88 88" aria-hidden className={className}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-sky)" />
          <stop offset="1" stopColor="var(--color-action)" />
        </linearGradient>
      </defs>
      <g transform="rotate(45 50 50)">
        <path d={ring.map(([x, y]) => tile(x, y, 19, 5.5)).join("")} fill={`url(#${id})`} />
        <path d={tile(40, 40, 20, 6)} fill="currentColor" />
      </g>
    </svg>
  );
}
