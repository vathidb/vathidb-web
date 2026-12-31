"use client";

import { useEffect, useRef } from "react";
import { LuPlus } from "react-icons/lu";
import { dashes, path, places, runLights, size } from "./trackLights";

// Many faint strokes, each shorter than the last, add up to a tail that fades.
const tails = Array.from({ length: 14 }, (_, index) => Number((1.26 - index * 0.09).toFixed(2)));

// The plus signs are a shortcut for the mouse; the button below does the same for everyone.
export function SponsorTrack({ onPick }: { onPick: () => void }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => runLights(track.current!), []);

  return (
    <div aria-hidden className="overflow-hidden mask-x-from-95% py-3">
      <div ref={track} className="relative w-[240%] md:w-full">
        <svg
          viewBox={`0 0 ${size.width} ${size.height}`}
          fill="none"
          strokeWidth="13"
          className="block w-full overflow-visible"
        >
          <path d={path} className="stroke-deep/60" />
          {tails.map((long) => (
            <path
              key={long}
              data-tail={long}
              d={path}
              pathLength="100"
              strokeDasharray={dashes(long)}
              className="stroke-sky opacity-15"
            />
          ))}
        </svg>
        {places.map((place) => (
          <button
            key={place}
            type="button"
            tabIndex={-1}
            onClick={onPick}
            className="absolute grid size-9 -translate-1/2 cursor-pointer place-items-center rounded-lg bg-night/70 text-text ring-1 ring-paper/30 transition-colors ring-inset before:absolute before:-inset-2 hover:bg-action md:size-11"
          >
            <LuPlus className="size-5 md:size-6" />
          </button>
        ))}
      </div>
    </div>
  );
}
