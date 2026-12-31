import { LuKeyRound, LuLock } from "react-icons/lu";
import { Art, glowing } from "./Art";
import { Tile } from "./Tile";

const symbols = "#7&@4%?8/=9$3*§+";
const icons = new Map([
  [11, LuLock],
  [22, LuKeyRound],
  [33, LuLock],
]);

// Characters nobody can read, with the key that opens them in the middle.
export function CipherArt() {
  return (
    <Art fade={false} className="mask-l-from-60%">
      {Array.from({ length: 45 }, (_, index) => {
        const Icon = icons.get(index);
        return (
          <Tile
            key={index}
            x={-23 + (index % 9) * 50}
            y={28 + Math.floor(index / 9) * 50}
            lit={!!Icon}
          >
            {Icon ? (
              <Icon x={13} y={13} size={18} />
            ) : (
              <text
                x="22"
                y="28"
                textAnchor="middle"
                className="fill-paper/35 stroke-none text-[17px]"
              >
                {symbols[(index * 7) % symbols.length]}
              </text>
            )}
          </Tile>
        );
      })}
      <path d="M121 100h72q6 0 6 6v22m0 44v22q0 6 6 6h72" className={glowing} />
    </Art>
  );
}
