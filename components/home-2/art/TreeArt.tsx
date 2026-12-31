import { LuFileCheck2, LuHash } from "react-icons/lu";
import { Art, glowing } from "./Art";
import { Tile } from "./Tile";

const width = 620;
const heights = [30, 100, 170, 248];
// The one record being shown, and so the way from it to the top.
const picked = 3;

const nodes = heights.flatMap((y, level) =>
  Array.from({ length: 2 ** level }, (_, index) => {
    const step = width / 2 ** level;
    const way = picked >> (3 - level);
    return {
      x: 70 + step * (index + 0.5),
      y,
      level,
      lit: index === way,
      beside: index === (way ^ 1),
    };
  }),
);

const branch = ({ x, y, level }: (typeof nodes)[number]) => {
  const reach = width / 2 ** (level + 2);
  const below = heights[level + 1];
  return [x - reach, x + reach].map((end) => `M${x} ${y}V${(y + below) / 2}H${end}V${below}`);
};

// A tree of hashes: one record's way to the top, and the few hashes needed beside it.
export function TreeArt() {
  const parents = nodes.filter(({ level }) => level < 3);
  return (
    <Art wide fade={false} className="mask-x-from-95% md:mask-x-from-75%">
      <path d={parents.flatMap(branch).join("")} />
      <path
        d={parents
          .filter(({ lit }) => lit)
          .map((node) => branch(node)[(picked >> (2 - node.level)) & 1])
          .join("")}
        className={glowing}
      />
      {nodes.map(({ x, y, level, lit, beside }) => (
        <Tile key={`${x} ${y}`} x={x - 22} y={y - 22} lit={lit}>
          {lit && level === 3 ? (
            <LuFileCheck2 x={13} y={13} size={18} />
          ) : (
            <LuHash
              x={14}
              y={14}
              size={16}
              className={lit ? "" : beside && level ? "text-ice" : "text-paper/25"}
            />
          )}
        </Tile>
      ))}
    </Art>
  );
}
