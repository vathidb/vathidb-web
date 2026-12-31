"use client";

import { useEffect } from "react";

// Lets the page glide after each turn of the mouse wheel. Touch and keyboard scroll as usual.
function glide() {
  let goal = scrollY;
  let place = scrollY;
  let last = 0;
  let frame = 0;

  const step = (now: number) => {
    const passed = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    place += (goal - place) * (1 - Math.exp(-passed * 9));
    if (Math.abs(goal - place) < 0.5) place = goal;
    scrollTo({ top: place, behavior: "instant" });
    frame = place === goal ? 0 : requestAnimationFrame(step);
  };
  const turn = (event: WheelEvent) => {
    const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (event.ctrlKey || sideways || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    if (!frame) goal = place = scrollY;
    const distance = event.deltaY * [1, 18, innerHeight][event.deltaMode];
    const end = document.documentElement.scrollHeight - innerHeight;
    goal = Math.max(0, Math.min(end, goal + distance));
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const ends = new AbortController();
  addEventListener("wheel", turn, { passive: false, signal: ends.signal });
  addEventListener("pointerdown", stop, { signal: ends.signal });
  addEventListener("keydown", stop, { signal: ends.signal });
  return () => {
    ends.abort();
    stop();
  };
}

export function SmoothScroll() {
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) return glide();
  }, []);
  return null;
}
