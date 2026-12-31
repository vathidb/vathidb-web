import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { cells, demoCell, fileSize, sections } from "../lib/fileMap.ts";

const root = new URL("../", import.meta.url);
const sample = readFileSync(new URL("public/invoices.vathidb", root));

function frameStarts(file: Buffer) {
  const starts: number[] = [];
  for (let at = 8; at < file.length; at += 12 + file.readUInt32LE(at)) starts.push(at);
  return starts;
}

test("the demo shows the bytes of the file people download", () => {
  assert.equal(sample.length, fileSize);
  for (const { offset, byte } of cells) assert.equal(sample[offset], byte);
});

test("every recorded error points at the entry holding the changed byte", () => {
  const starts = frameStarts(sample);
  for (const { offset, corruptAt } of cells) {
    assert.equal(
      corruptAt,
      starts.findLast((start) => start <= offset),
    );
  }
});

test("sections start where entries start and cover the whole file", () => {
  const starts = frameStarts(sample);
  for (const { start } of sections.slice(1)) assert.ok(starts.includes(start));
  assert.equal(sections.at(-1)?.end, fileSize);
  assert.equal(cells[demoCell].offset, 12552);
});

test("the page makes no claim the project rules out", () => {
  const banned =
    /quantum-(proof|safe)|unhackable|tamper-proof|military|bank-(grade|level)|trusted by|blockchain|zero-knowledge|stronger than|(most secure|fastest|strongest) /i;
  for (const name of readdirSync(new URL("components/", root), { recursive: true }) as string[]) {
    if (!/\.tsx?$/.test(name)) continue;
    const found = readFileSync(new URL(`components/${name}`, root), "utf8").match(banned);
    assert.equal(found, null, `${name}: ${found?.[0]}`);
  }
});
