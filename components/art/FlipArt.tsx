import { glowing } from "./Art";
import { StageArt } from "./StageArt";
import { Tile } from "./Tile";

const bits = Array.from({ length: 99 }, (_, index) => ({
  x: (index % 11) * 52,
  y: Math.floor(index / 11) * 52 + 2,
  bit: (index * 7) % 3 === 0 ? 1 : 0,
}));
const flipped = [25, 49, 73];

// The file as rows of bits, with one flipped near the start, the middle and the end.
export function FlipArt() {
  return (
    <StageArt>
      <path
        d="M180 106h72q8 0 8 8v72m22 24h74q8 0 8 8v74"
        pathLength="1"
        className={`play-draw ${glowing}`}
      />
      {bits.map(({ x, y, bit }, index) => {
        const lit = flipped.includes(index);
        return (
          <g key={index}>
            {!lit && <circle cx={x} cy={y} r="13" className="fill-night stroke-none" />}
            {lit && <Tile x={x - 22} y={y - 22} lit />}
            <text
              x={x}
              y={y + 6}
              textAnchor="middle"
              className={`stroke-none text-[17px] ${lit ? "play-new fill-paper" : "fill-paper/35"}`}
              style={{ animationDelay: `${flipped.indexOf(index) * 0.8}s` }}
            >
              {lit ? 1 - bit : bit}
            </text>
            {lit && (
              <text
                x={x}
                y={y + 6}
                textAnchor="middle"
                className="play-old fill-paper stroke-none text-[17px] opacity-0"
                style={{ animationDelay: `${flipped.indexOf(index) * 0.8}s` }}
              >
                {bit}
              </text>
            )}
          </g>
        );
      })}
    </StageArt>
  );
}
