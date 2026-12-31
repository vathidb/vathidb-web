"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startLight } from "./heroLightField";
import { Ray } from "./heroRay";

// Light over scrambled characters that follows the mouse, with the hero's words on top.
export function HeroLight({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);

  useEffect(() => startLight(canvas.current!, new Ray(), words.current!), []);

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 -z-10 size-full mask-b-from-75%"
      />
      <div ref={words} className="relative isolate w-fit">
        <div
          aria-hidden
          className="absolute -z-10 max-md:hidden rounded-xl bg-night/65 opacity-(--glass,0) ring-1 ring-paper/20 backdrop-blur-md ring-inset md:-inset-x-9 md:-inset-y-8"
        />
        {children}
      </div>
    </>
  );
}
