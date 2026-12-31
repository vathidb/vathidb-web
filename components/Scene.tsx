"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { WebGLRenderer } from "three";

export type Three = typeof import("three");

export type Drawing = {
  // Seconds stay still for people who ask for less motion.
  draw: (seconds: number, width: number, height: number) => void;
  dispose: () => void;
};

type Props = {
  // Left out when the scene is only decoration.
  label?: string;
  className?: string;
  // Lets the page show through behind the scene.
  clear?: boolean;
  // Keep it the same between renders, or the scene starts over.
  build: (three: Three, renderer: WebGLRenderer) => Drawing;
  // Shown until the scene is ready, and where WebGL is missing.
  children?: ReactNode;
};

export function Scene({ label, className, clear = false, build, children }: Props) {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = frame.current;
    if (!box) return;
    let stop = () => {};
    let gone = false;

    async function start(box: HTMLDivElement) {
      const three = await import("three");
      if (gone) return;

      const renderer = new three.WebGLRenderer({ antialias: true, alpha: clear });
      const drawing = build(three, renderer);
      const canvas = renderer.domElement;
      canvas.className = "absolute inset-0";
      box.append(canvas);

      const calm = matchMedia("(prefers-reduced-motion: reduce)");
      let seconds = 0;
      let last = performance.now();
      const tick = (now: number) => {
        if (!calm.matches) seconds += Math.min((now - last) / 1000, 0.1);
        last = now;
        const { clientWidth: width, clientHeight: height } = box;
        if (width && height) drawing.draw(seconds, width, height);
      };

      const resize = new ResizeObserver(() => {
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(box.clientWidth, box.clientHeight);
        tick(performance.now());
      });
      const watch = new IntersectionObserver(([entry]) => {
        renderer.setAnimationLoop(entry.isIntersecting ? tick : null);
      });
      resize.observe(box);
      watch.observe(box);

      stop = () => {
        resize.disconnect();
        watch.disconnect();
        renderer.setAnimationLoop(null);
        drawing.dispose();
        renderer.dispose();
        canvas.remove();
      };
    }

    start(box).catch(() => {});
    return () => {
      gone = true;
      stop();
    };
  }, [build, clear]);

  return (
    <div
      ref={frame}
      role={label && "img"}
      aria-label={label}
      aria-hidden={!label}
      className={`overflow-hidden ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
