import { LuDatabase, LuRepeat2 } from "react-icons/lu";
import { glowing } from "./Art";
import { Badge } from "./Badge";
import { Sheet } from "./Sheet";
import { StageArt } from "./StageArt";

const database = <LuDatabase x={25.5} y={27.5} size={13} className="text-paper/70" />;

// Another database file takes the place of the real one.
export function SwapArt() {
  return (
    <StageArt>
      <g className="play-there">
        <g opacity="0.5">
          <Sheet x={106} y={128} mark={database} />
        </g>
      </g>
      <g className="play-back">
        <Sheet x={278} y={128} mark={database} lit />
      </g>
      <path
        d="M346 116V92q0-12-12-12H186q-12 0-12 12v22m-7-8 7 8 7-8M174 304v24q0 12 12 12h148q12 0 12-12v-22m-7 8 7-8 7 8"
        className={glowing}
      />
      <Badge x={260} y={210} Icon={LuRepeat2} turns />
    </StageArt>
  );
}
