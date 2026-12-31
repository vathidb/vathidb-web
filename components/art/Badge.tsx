import type { IconType } from "react-icons";
import { glowing } from "./Art";

type Props = { x: number; y: number; Icon: IconType; turns?: boolean };

// A glowing round mark that says what happens at this point of a drawing.
export function Badge({ x, y, Icon, turns }: Props) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="24" className={`fill-night ${glowing}`} />
      <circle r="18" className="stroke-sky/50" />
      <g className={turns ? "play-turn" : ""}>
        <Icon x={-9} y={-9} size={18} className="text-paper" />
      </g>
    </g>
  );
}
