import type { DocPage } from "./types";

export const documents: DocPage = {
  slug: "documents",
  group: "Guides",
  title: "Documents and queries",
  description:
    "Save JSON documents in collections, run queries with conditions or SQL, search text and read data as it stood at an earlier point or time.",
  blocks: [
    { h: "Documents in collections" },
    {
      p: "A document is JSON stored under a key in a collection. Every change is a new signed record, so older versions stay readable.",
    },
    {
      code: `vathidb insert db users pooja '{"name":"Pooja"}'
vathidb update db users pooja '{"name":"Pooja","age":31}'
vathidb doc db users pooja
vathidb keys db users
vathidb history db users pooja
vathidb delete db users pooja`,
      lang: "sh",
    },
    { h: "Find documents" },
    {
      p: 'Conditions use `=`, `!=`, `>`, `>=`, `<`, `<=`, and `^=` for "starts with". Nested fields use dots. Sort with `--sort` (a minus sign for descending), pick fields with `--select` and cap results with `--limit`.',
    },
    {
      code: "vathidb find db users 'age>=30' 'city.name=Hyderabad' --sort -age --select name,age --limit 10",
      lang: "sh",
    },
    {
      p: "In Rust, `find` does the same. `create_index` adds a field index so non-matching documents are skipped.",
    },
    { h: "SQL" },
    {
      p: "A small SQL subset covers selecting, filtering, sorting, grouping with `COUNT`, `SUM` and `AVG`, and joins.",
    },
    {
      code: `vathidb sql db "SELECT name, age FROM users WHERE age >= 30 ORDER BY age DESC LIMIT 10"
vathidb sql db "SELECT city, COUNT(*), AVG(age) FROM users GROUP BY city"
vathidb sql db "SELECT u.name, o.total FROM users u JOIN orders o ON o.user = u._key"`,
      lang: "sh",
    },
    { h: "Full-text search" },
    {
      p: "Search one text field, most relevant first. It works for languages that put spaces between words; Chinese, Japanese and Thai text isn't split into words yet.",
    },
    { code: 'vathidb search db users bio "signing keys" --limit 5', lang: "sh" },
    { h: "Read the past" },
    {
      p: "Every record carries the time its author signed it. In Rust, `as_of` reads any document or record as it stood at an earlier point, and `as_of_time` at an earlier time. Queries run at any earlier point too.",
    },
    { h: "Plain records" },
    {
      p: "Besides documents, you can append raw records and read them by number.",
    },
    {
      code: `vathidb put db "hello"
vathidb get db 0`,
      lang: "sh",
    },
    { h: "Speed" },
    {
      list: [
        "Batches save many records with one commit and one signature.",
        "Checkpoints let open skip re-verifying old records.",
        "`reader()` gives other threads a frozen view that never blocks the writer.",
      ],
    },
  ],
};
