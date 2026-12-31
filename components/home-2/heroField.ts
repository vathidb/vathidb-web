const symbols = "#$%&@§?!<>=/*+~x38479";
const words = ["encrypted", "signed", "linked", "checked", "private", "your keys", "no server"];

export type Cell = { x: number; y: number; scrambled: string; plain: string; rank: number };

export const scramble = () => symbols[Math.floor(Math.random() * symbols.length)];

// A grid of scrambled characters, each with the readable one that belongs in its place.
export function buildField(width: number, height: number, top: number): Cell[] {
  const cells: Cell[] = [];
  const across = Math.ceil(width / 20);
  for (let y = top, row = 0; y < height; y += 22, row++) {
    let line = "";
    for (let next = row * 3; line.length < across; next++)
      line += `${words[next % words.length]}   `;
    for (let column = 0; column < across; column++)
      cells.push({
        x: column * 20 + 10,
        y,
        scrambled: scramble(),
        plain: line[column],
        rank: Math.random(),
      });
  }
  return cells;
}

export const ease = (from: number, to: number, value: number) => {
  const part = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return part * part * (3 - 2 * part);
};
