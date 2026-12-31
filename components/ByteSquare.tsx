import type { CSSProperties } from "react";
import { grouped, type Cell } from "@/lib/fileMap";

type Props = {
  cell: Cell;
  changed: boolean;
  damaged: boolean;
  delay: number;
  tabbable: boolean;
  onPick: () => void;
};

export function ByteSquare({ cell, changed, damaged, delay, tabbable, onPick }: Props) {
  const style = {
    "--ink": damaged ? "var(--color-correction)" : "var(--color-sky)",
    "--amount": `${10 + Math.round((cell.byte / 255) * 70)}%`,
    transitionDelay: damaged ? `${delay}ms` : "0ms",
  } as CSSProperties;

  return (
    <button
      type="button"
      tabIndex={tabbable ? 0 : -1}
      aria-label={`Change byte ${grouped(cell.offset)}`}
      aria-pressed={changed}
      onClick={onPick}
      style={style}
      className={`aspect-square cursor-pointer rounded-[25%] transition-colors duration-200 hover:outline-2 hover:outline-text focus-visible:z-10 motion-reduce:transition-none ${changed ? "bg-text" : "bg-inked"}`}
    />
  );
}
