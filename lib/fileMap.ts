import recorded from "../data/recorded.json" with { type: "json" };

export const fileSize = 18828;

// Section starts, read from the frames of public/invoices.vathidb.
export const sections = [
  { name: "Keys", start: 0, end: 2961 },
  { name: "Record 0", start: 2961, end: 8250 },
  { name: "Record 1", start: 8250, end: 13539 },
  { name: "Record 2", start: 13539, end: fileSize },
];

export type Cell = { offset: number; byte: number; corruptAt: number };

// Each result was recorded by flipping the lowest bit of that byte and running `vathidb verify`.
export const cells: Cell[] = recorded.offsets.map((offset, i) => ({
  offset,
  byte: recorded.bytes[i],
  corruptAt: recorded.corruptAt[i],
}));

export const demoCell = cells.findIndex((cell) => cell.offset === 12552);

export const sectionOf = (offset: number) => sections.findIndex((s) => offset < s.end);

export const hex = (byte: number) => byte.toString(16).padStart(2, "0");

export const grouped = (n: number) => n.toLocaleString("en-US");
