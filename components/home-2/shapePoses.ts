// Where the shape sits while a section is in the middle of the screen. x and y are parts of the
// screen from its centre, scale is a part of its height, and turns are in radians.
export type Pose = {
  x: number;
  y: number;
  scale: number;
  lean: number;
  roll: number;
  power: number;
  // How much of that power phones get, where words sit right on the shape.
  phone: number;
};

export const poses: Record<string, Pose> = {
  hero: { x: 0, y: 1.6, scale: 0.66, lean: -0.2, roll: 0, power: 0, phone: 0.03 },
  sponsors: { x: 0, y: -1.6, scale: 0.8, lean: 0.3, roll: 0, power: 0, phone: 0.03 },
  check: { x: 0.1, y: 1.9, scale: 0.6, lean: 0, roll: 0.6, power: 0, phone: 0.03 },
  attacks: { x: -0.42, y: 0.12, scale: 0.6, lean: 0.6, roll: 1.1, power: 0.7, phone: 0.03 },
  standards: { x: 0, y: 0.72, scale: 0.66, lean: -0.5, roll: 0, power: 0.7, phone: 0.03 },
  fit: { x: -0.6, y: 0.3, scale: 0.6, lean: 0.6, roll: 0.6, power: 0.6, phone: 0.03 },
  start: { x: -0.35, y: 0.3, scale: 0.62, lean: 0.4, roll: 0.3, power: 0.7, phone: 0.03 },
  questions: { x: -0.5, y: -0.1, scale: 0.6, lean: 0.8, roll: 0.8, power: 0.65, phone: 0.012 },
  end: { x: 0.2, y: 0.14, scale: 0.62, lean: 1.2, roll: -0.5, power: 0.9, phone: 0.5 },
};
