export type Attack = {
  name: string;
  result: string;
  // Share of the file still present, and the part touched, as fractions of its length.
  kept: number;
  touched: [number, number];
};

const rolledBack = "rollback detected: anchor has 3 records, file has 1";
const refused = "wrong password or tampered file header";

// Printed by `cargo run --release --example break_it`; positions follow examples/break_it.rs.
export const attacks: Attack[] = [
  {
    name: "flip one bit near the start",
    result: "log file is corrupt at byte 308",
    kept: 1,
    touched: [0.1, 0.1],
  },
  {
    name: "flip one bit in the middle",
    result: "log file is corrupt at byte 8250",
    kept: 1,
    touched: [0.5, 0.5],
  },
  {
    name: "flip one bit near the end",
    result: "log file is corrupt at byte 13539",
    kept: 1,
    touched: [0.95, 0.95],
  },
  {
    name: "change a record and fix its checksums",
    result: refused,
    kept: 1,
    touched: [0.72, 1],
  },
  { name: "restore an older copy", result: rolledBack, kept: 0.438, touched: [0.438, 1] },
  { name: "delete the end of the file", result: rolledBack, kept: 0.667, touched: [0.667, 1] },
  { name: "swap in a stranger's database", result: refused, kept: 1, touched: [0, 1] },
];
