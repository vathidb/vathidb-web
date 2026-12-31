import { Art, glowing } from "./Art";

const radius = 128;

// Dots on the front half of a globe, denser where the pattern below says so.
const dots = Array.from({ length: 33 }, (_, row) => {
  const up = ((row - 16) / 17) * (Math.PI / 2);
  const count = Math.round(44 * Math.cos(up));
  return Array.from({ length: count }, (_, index) => {
    const turn = ((index + 0.5) / count - 0.5) * Math.PI;
    const wave = Math.sin(turn * 2.4 + up * 1.7) + Math.cos(up * 4.2 - turn * 1.6);
    return {
      x: +(200 + radius * Math.cos(up) * Math.sin(turn)).toFixed(1),
      y: +(150 + radius * Math.sin(up)).toFixed(1),
      size: wave > 0.35 ? 1.2 : 0.55,
    };
  });
}).flat();

const pins = [
  { x: 134, y: 190, label: "1 record" },
  { x: 200, y: 96, label: "2 records" },
  { x: 274, y: 176, label: "3 records" },
];

export function GlobeArt() {
  return (
    <Art fade={false}>
      <g className="fill-paper/45 stroke-none mask-b-from-60% max-md:mask-b-from-35% max-md:mask-b-to-85%">
        {dots.map(({ x, y, size }) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={size} />
        ))}
      </g>
      <path d="M270 170Q250 110 206 96M194 96Q150 112 137 183" className={glowing} />
      <path d="m131 175 6 8 7-7" className={glowing} />
      {pins.map(({ x, y, label }) => (
        <g key={label}>
          <circle cx={x} cy={y} r="6" className="fill-night stroke-paper" />
          <circle cx={x} cy={y} r="2.5" className="fill-paper stroke-none" />
          <rect
            x={x - 36}
            y={y - 38}
            width="72"
            height="23"
            rx="11.5"
            className={`fill-night ${glowing}`}
          />
          <text
            x={x}
            y={y - 22.5}
            textAnchor="middle"
            className="fill-paper stroke-none text-[12px]"
          >
            {label}
          </text>
        </g>
      ))}
    </Art>
  );
}
