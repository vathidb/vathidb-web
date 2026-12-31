import { ease } from "./heroField";

export type Pointer = { x: number; y: number; inside: boolean };

export type Light = {
  // Where the characters start, in pixels from the top.
  top: number;
  resize: (width: number, height: number) => void;
  move: (pointer: Pointer, passed: number, drift: number) => void;
  // How bright a point is, and how much its characters show without light, from 0 to 1.
  at: (x: number, y: number) => number;
  faint: (x: number, y: number) => number;
};

// One ray of light. It closes fully on one side before it opens on the other.
export class Ray implements Light {
  top = 74;
  side: "left" | "right" = "right";
  open = 1;
  private aim = 0;
  private width = 1;
  private height = 1;
  private small = false;

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.small = width < 768;
    this.top = this.small ? 124 : 74;
    this.aim = this.middle;
  }

  private get middle() {
    return this.height * (this.small ? 0.76 : 0.5);
  }

  private get length() {
    return this.width * (this.small ? 1.1 : 0.64);
  }

  // How far a point is along the ray: 0 at its tip, 1 at the edge of the screen.
  private along(x: number) {
    return 1 - (this.side === "right" ? this.width - x : x) / this.length;
  }

  move(pointer: Pointer, passed: number, drift: number) {
    const place = pointer.inside ? pointer.x / this.width : 1;
    const edge = this.side === "right" ? 0.46 : 0.54;
    const wanted = place < edge ? "left" : "right";
    if (wanted === this.side) this.open = Math.min(1, this.open + passed / 0.55);
    else this.open = Math.max(0, this.open - passed / 0.3);
    if (this.open === 0) this.side = wanted;

    const goal = pointer.inside ? pointer.y : this.middle + drift * this.height * 0.07;
    this.aim += (goal - this.aim) * (1 - Math.exp(-passed * 5));
  }

  at(x: number, y: number) {
    const t = this.along(x);
    if (t <= 0 || this.open === 0) return 0;
    const shown = ease(0, 1, this.open);
    const lean = Math.max(-0.45, Math.min(0.45, (this.aim - this.middle) / this.height)) * 1.5;
    const spread = 14 + t * t * this.height * (this.small ? 0.2 : 0.46) * (0.3 + 0.7 * shown);
    const off = (y - this.middle - lean * t * this.height * 0.8) / spread;
    return Math.exp(-off * off) * ease(0, 0.55, t) * shown;
  }

  // Faint characters stay visible around the open side.
  faint(x: number, y: number) {
    if (this.small && y < this.height * 0.55) return 0;
    return ease(this.small ? 0 : 0.2, this.small ? 0.5 : 0.78, this.along(x)) * this.open;
  }
}
