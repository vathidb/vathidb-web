export const size = { width: 1200, height: 240 };

const turns = Array.from(
  { length: 20 },
  (_, turn) =>
    `V215A15 15 0 0 0 ${turn * 60 + 45} 215V25A15 15 0 0 1 ${turn < 19 ? `${turn * 60 + 75} 25` : "1200 10"}`,
);
export const path = `M0 10A15 15 0 0 1 15 25${turns.join("")}`;

// How far each light is behind the next, in hundredths of the whole track.
const gaps = [9, 12, 8, 11, 10, 12, 8, 10, 9, 11];
export const places = gaps.map((_, index) =>
  gaps.slice(0, index).reduce((sum, gap) => sum + gap, 0),
);
export const dashes = (long: number) => gaps.map((gap) => `${long} ${gap - long}`).join(" ");

const pace = 0.8;

// Moves the lights and their plus signs along the track. They wait while the mouse is on one.
export function runLights(track: HTMLElement) {
  const line = track.querySelector("path")!;
  const tails = [...track.querySelectorAll<SVGPathElement>("[data-tail]")];
  const signs = [...track.querySelectorAll<HTMLElement>("button")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const total = line.getTotalLength();
  let progress = 3;
  let speed = pace;
  let last = 0;
  let frame = 0;

  const place = () => {
    for (const tail of tails)
      tail.style.strokeDashoffset = `${Number(tail.dataset.tail) - progress}`;
    signs.forEach((sign, index) => {
      const { x, y } = line.getPointAtLength((((places[index] + progress) % 100) / 100) * total);
      sign.style.left = `${(x / size.width) * 100}%`;
      sign.style.top = `${(y / size.height) * 100}%`;
    });
  };
  const run = (now: number) => {
    const passed = Math.min(0.05, (now - last) / 1000);
    last = now;
    const wanted = calm.matches || track.querySelector("button:hover") ? 0 : pace;
    speed += (wanted - speed) * (1 - Math.exp(-passed * 12));
    if (!calm.matches) progress = (progress + speed * passed) % 100;
    place();
    frame = requestAnimationFrame(run);
  };

  place();
  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(run);
  });
  seen.observe(track);
  return () => {
    seen.disconnect();
    cancelAnimationFrame(frame);
  };
}
