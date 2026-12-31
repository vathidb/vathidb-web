import { LuHash, LuPencil } from "react-icons/lu";
import { glowing } from "./Art";
import { Badge } from "./Badge";
import { Sheet } from "./Sheet";
import { StageArt } from "./StageArt";

// One record in the chain is rewritten, then its checksum is fixed to match.
export function EditArt() {
  return (
    <StageArt>
      <path d="M0 210H520" />
      <Sheet x={20} y={128} />
      <Sheet x={364} y={128} />
      <Sheet x={192} y={128} lit>
        <rect
          x="17"
          y="83"
          width="102"
          height="6"
          rx="3"
          className="play-write fill-sky stroke-none"
        />
      </Sheet>
      <path
        d="M328 214h8q8 0 8 8v90q0 8-8 8h-52"
        pathLength="1"
        className={`play-draw ${glowing}`}
      />
      <g className="play-pen">
        <Badge x={328} y={214} Icon={LuPencil} />
      </g>
      <Badge x={260} y={320} Icon={LuHash} />
    </StageArt>
  );
}
