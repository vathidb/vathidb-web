import { buildField, ease, scramble, type Cell } from "./heroField";
import type { Light } from "./heroRay";

const grain = 7;

const colour = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();

// 256 colours from the dark page to the brightest light, read from the design tokens.
function colourSteps() {
  const context = Object.assign(document.createElement("canvas"), {
    width: 256,
    height: 1,
  }).getContext("2d")!;
  const blend = context.createLinearGradient(0, 0, 256, 0);
  blend.addColorStop(0, colour("night"));
  blend.addColorStop(0.45, colour("deep"));
  blend.addColorStop(0.85, colour("sky"));
  blend.addColorStop(1, `color-mix(in oklab, ${colour("sky")}, ${colour("ice")} 55%)`);
  context.fillStyle = blend;
  context.fillRect(0, 0, 256, 1);
  return new Uint32Array(context.getImageData(0, 0, 256, 1).data.buffer);
}

export function startLight(canvas: HTMLCanvasElement, ray: Light, words?: HTMLElement) {
  const context = canvas.getContext("2d")!;
  const glow = document.createElement("canvas");
  const glowContext = glow.getContext("2d")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Touch screens have nothing to hover, so the light wanders by itself.
  const wander = !calm && matchMedia("(hover: none)").matches;
  const font = getComputedStyle(canvas).fontFamily;
  const steps = colourSteps();
  const [ice, night, white] = ["ice", "night", "text"].map(colour);
  const mouse = { x: 0, y: 0, here: false };
  let width = 0;
  let height = 0;
  let cells: Cell[] = [];
  let pixels: ImageData;
  let near = 0;
  let last = 0;
  let frame = 0;

  function resize() {
    ({ clientWidth: width, clientHeight: height } = canvas);
    const sharp = Math.min(2, devicePixelRatio);
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    context.scale(sharp, sharp);
    context.textAlign = "center";
    context.textBaseline = "middle";
    glow.width = Math.ceil(width / grain);
    glow.height = Math.ceil(height / grain);
    pixels = glowContext.createImageData(glow.width, glow.height);
    ray.resize(width, height);
    cells = buildField(width, height, ray.top);
  }

  function drawGlow() {
    const colours = new Uint32Array(pixels.data.buffer);
    for (let y = 0, i = 0; y < glow.height; y++)
      for (let x = 0; x < glow.width; x++, i++)
        colours[i] = steps[Math.round(ray.at(x * grain, y * grain) * 255)];
    glowContext.putImageData(pixels, 0, 0);
    context.imageSmoothingQuality = "high";
    context.drawImage(glow, 0, 0, glow.width * grain, glow.height * grain);
  }

  function drawCharacters(x: number, y: number) {
    const radius = width < 768 ? 95 : 150;
    for (const cell of cells) {
      if (!calm && Math.random() < 0.0025) cell.scrambled = scramble();
      const light = ray.at(cell.x, cell.y);
      const reach = Math.hypot(cell.x - x, cell.y - y);
      const readable = near * ease(radius, radius * 0.65, reach) > 0.5;
      const faint = ray.faint(cell.x, cell.y);
      if (!readable && cell.rank > Math.max(faint * 1.1, light * 1.4)) continue;
      const strength = readable ? 1 : Math.max(faint * 0.16, light);
      if (strength < 0.02) continue;

      const bright = light > 0.5;
      context.globalAlpha = bright && !readable ? 0.8 : strength;
      context.font = `500 15px ${font}`;
      context.fillStyle = bright ? night : readable ? white : ice;
      context.fillText(readable ? cell.plain : cell.scrambled, cell.x, cell.y);
    }
    context.globalAlpha = 1;
  }

  // The glass behind the words shows only once light or readable characters get there.
  function showGlass(words: HTMLElement, x: number, y: number, left: number, top: number) {
    const box = words.getBoundingClientRect();
    let light = 0;
    for (let column = 0; column <= 4; column++)
      for (let row = 0; row <= 3; row++)
        light = Math.max(
          light,
          ray.at(
            box.left - left + (box.width * column) / 4,
            box.top - top + (box.height * row) / 3,
          ),
        );
    const aside = Math.max(box.left - left - x, 0, x - box.right + left);
    const above = Math.max(box.top - top - y, 0, y - box.bottom + top);
    const touched = near * ease(180, 90, Math.hypot(aside, above));
    words.style.setProperty("--glass", Math.max(ease(0.06, 0.25, light), touched).toFixed(3));
  }

  function draw(now: number) {
    const passed = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { left, top } = canvas.getBoundingClientRect();
    const alone = wander && !mouse.here;
    const small = width < 768;
    const x = alone ? width * (0.5 + 0.36 * Math.cos(now / 1900)) : mouse.x - left;
    const y = alone ? height * ((small ? 0.76 : 0.5) + 0.06 * Math.sin(now / 1300)) : mouse.y - top;
    const inside = alone || (mouse.here && y >= 0 && y < height);
    near += ((inside ? 1 : 0) - near) * (1 - Math.exp(-passed * 8));
    ray.move({ x, y, inside }, passed, calm ? 0 : Math.sin(now / 2000));
    drawGlow();
    drawCharacters(x, y);
    if (words) showGlass(words, x, y, left, top);
    frame = requestAnimationFrame(draw);
  }

  const stop = new AbortController();
  const listen = { signal: stop.signal, passive: true };
  // Taps and swipes are for scrolling, so only a mouse moves the light.
  const follow = ({ clientX, clientY, pointerType }: PointerEvent) =>
    pointerType === "mouse" && Object.assign(mouse, { x: clientX, y: clientY, here: true });
  const leave = () => (mouse.here = false);
  addEventListener("pointermove", follow, listen);
  document.documentElement.addEventListener("pointerleave", leave, listen);

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  resize();

  // It rests while the hero is off screen.
  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  });
  seen.observe(canvas);

  return () => {
    stop.abort();
    sizes.disconnect();
    seen.disconnect();
    cancelAnimationFrame(frame);
  };
}
