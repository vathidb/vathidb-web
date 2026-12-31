import {
  LuCheck,
  LuClock3,
  LuFileText,
  LuHash,
  LuKeyRound,
  LuLink2,
  LuSignature,
} from "react-icons/lu";
import { Art, glowing } from "./Art";

const parts = [
  { Icon: LuFileText, x: 160, y: 78 },
  { Icon: LuHash, x: 240, y: 78 },
  { Icon: LuKeyRound, x: 120, y: 150 },
  { Icon: LuLink2, x: 280, y: 150 },
  { Icon: LuSignature, x: 160, y: 222 },
  { Icon: LuClock3, x: 240, y: 222 },
];

export function OrbitArt() {
  return (
    <Art fade={false} className="overflow-visible">
      {parts.map(({ Icon, x, y }) => (
        <g key={`${x} ${y}`}>
          <path d={`M200 150 ${x} ${y}`} className="stroke-sky/30" />
          <circle cx={x} cy={y} r="27" className="fill-night stroke-paper/30" />
          <Icon x={x - 11} y={y - 11} size={22} className="text-paper/60" />
        </g>
      ))}
      <circle cx="200" cy="150" r="27" className={`fill-night ${glowing}`} />
      <circle cx="200" cy="150" r="21" className="stroke-sky/40" />
      <LuCheck x={190} y={140} size={20} className="text-paper" />
    </Art>
  );
}
