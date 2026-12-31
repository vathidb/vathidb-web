import { LuHistory } from "react-icons/lu";
import { glowing } from "./Art";
import { Badge } from "./Badge";
import { Sheet } from "./Sheet";
import { StageArt } from "./StageArt";

const copies = [
  { records: 3, x: 278, y: 62 },
  { records: 2, x: 198, y: 112 },
  { records: 1, x: 118, y: 162 },
];

// Three copies of the file, newest at the back; the oldest is put back in front.
export function RollbackArt() {
  return (
    <StageArt>
      {copies.map(({ records, x, y }) => (
        <g key={records} className={records === 1 ? "play-return" : ""}>
          <Sheet
            x={x}
            y={y}
            lit={records === 1}
            mark={
              <text
                x="32"
                y="38.5"
                textAnchor="middle"
                className="fill-paper stroke-none text-[13px]"
              >
                {records}
              </text>
            }
          />
        </g>
      ))}
      <path d="M376 236v52q0 12-12 12H262" pathLength="1" className={`play-draw ${glowing}`} />
      <Badge x={376} y={268} Icon={LuHistory} turns />
    </StageArt>
  );
}
