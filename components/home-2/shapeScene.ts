import type { WebGLRenderer } from "three";
import type { Drawing, Three } from "@/components/home-2/Scene";
import { poses, type Pose } from "./shapePoses";
import { dashFragment, dashVertex, glowFragment, glowVertex } from "./shapeShader";
import { themeColour } from "@/components/home-2/themeColour";

const around = 150;
const along = 76;
const away = 10;

// Sections name their pose in data-pose; the shape moves between them as the page scrolls.
function poseAt(sections: HTMLElement[]): Pose {
  const middle = innerHeight / 2;
  const stops = sections.map((section) => {
    const { top, height } = section.getBoundingClientRect();
    const hold = Math.max(height / 2 - middle, 0);
    return {
      from: top + height / 2 - hold - middle,
      to: top + height / 2 + hold - middle,
      section,
    };
  });
  const next = stops.findIndex((stop) => stop.to > 0);
  const after = stops[next === -1 ? stops.length - 1 : next];
  const before = stops[Math.max(next === -1 ? stops.length - 1 : next - 1, 0)];
  const end = poses[after.section.dataset.pose!];
  if (after === before || after.from <= 0) return end;

  const start = poses[before.section.dataset.pose!];
  const part = -before.to / (after.from - before.to);
  const eased = part * part * (3 - 2 * part);
  const mixed = { ...start };
  for (const key of Object.keys(start) as (keyof Pose)[])
    mixed[key] += (end[key] - start[key]) * eased;
  return mixed;
}

export function buildShape(three: Three, renderer: WebGLRenderer): Drawing {
  const uniforms = {
    size: { value: new three.Vector2() },
    centre: { value: new three.Vector2() },
    width: { value: 1 },
    power: { value: 1 },
    seconds: { value: 0 },
    sky: { value: themeColour(three, "sky") },
    ice: { value: themeColour(three, "ice") },
    deep: { value: themeColour(three, "deep") },
  };

  const sheet = new three.PlaneGeometry(2, 2);
  const glow = new three.ShaderMaterial({
    vertexShader: glowVertex,
    fragmentShader: glowFragment,
    uniforms,
    depthTest: false,
  });

  const spots = new Float32Array(around * along * 2);
  for (let index = 0; index < around * along; index++) {
    const row = Math.floor(index / around);
    spots[index * 2] = (((index % around) + (row % 2) / 2) / around) * Math.PI * 2;
    spots[index * 2 + 1] = (row / along) * Math.PI * 2;
  }
  const pieces = new three.InstancedBufferGeometry();
  pieces.index = sheet.index;
  pieces.setAttribute("position", sheet.getAttribute("position"));
  pieces.setAttribute("spot", new three.InstancedBufferAttribute(spots, 2));
  pieces.instanceCount = around * along;
  const dashes = new three.ShaderMaterial({
    vertexShader: dashVertex,
    fragmentShader: dashFragment,
    uniforms,
    transparent: true,
    blending: three.AdditiveBlending,
    depthTest: false,
    side: three.DoubleSide,
  });

  const back = new three.Mesh(sheet, glow);
  const ring = new three.Mesh(pieces, dashes);
  back.frustumCulled = ring.frustumCulled = false;
  back.renderOrder = -1;
  const holder = new three.Group().add(ring);
  const scene = new three.Scene().add(back, holder);
  const camera = new three.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = away;
  const tall = 2 * away * Math.tan((35 * Math.PI) / 360);

  const sections = [...document.querySelectorAll<HTMLElement>("[data-pose]")];
  let shown: Pose | null = null;

  return {
    draw(seconds, width, height) {
      const wanted = poseAt(sections);
      // The shape follows the page a little late, so it glides.
      if (!shown) shown = { ...wanted };
      for (const key of Object.keys(wanted) as (keyof Pose)[])
        shown[key] += (wanted[key] - shown[key]) * 0.07;

      const across = (tall * width) / height;
      const scale = shown.scale * tall * 0.52 * Math.min(1, 0.55 + (width / height) * 0.35);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      holder.position.set(shown.x * across, shown.y * tall, 0);
      holder.rotation.set(shown.lean, 0, shown.roll);
      holder.scale.setScalar(scale);
      ring.rotation.y = seconds * 0.07;

      uniforms.size.value.set(width, height);
      uniforms.centre.value.set(shown.x, shown.y);
      uniforms.width.value = shown.scale * 0.8;
      uniforms.power.value = shown.power * (width < 768 ? shown.phone : 1);
      uniforms.seconds.value = seconds;
      renderer.render(scene, camera);
    },
    dispose() {
      for (const item of [sheet, glow, pieces, dashes]) item.dispose();
    },
  };
}
