import { readFileSync } from "node:fs";
import { join } from "node:path";
import { docPath, docs } from "@/data/docs";
import type { Block } from "@/data/docs/types";

// Links between the Rust repo's files become docs pages; only vathidb's own GitHub stays external.
const pages: Record<string, string> = {
  "VISION.md": "vision",
  "ARCHITECTURE.md": "architecture",
  "CRYPTOGRAPHY.md": "cryptography",
  "THREAT_MODEL.md": "threat-model",
  "FORMAT.md": "file-format",
  "BENCHMARKS.md": "benchmarks",
  "DEPENDENCIES.md": "dependencies",
  "SECURITY.md": "security-policy",
  "CONTRIBUTING.md": "contributing",
  "CHANGELOG.md": "changelog",
  "CODE_OF_CONDUCT.md": "code-of-conduct",
  "README.md": "",
  "LICENSE-MIT": "license",
  "LICENSE-APACHE": "license",
};

function href(to: string): string | null {
  const [file, anchor] = to.split("#");
  const name = file.split("/").pop() ?? "";
  if (name in pages) return `/docs${pages[name] && `/${pages[name]}`}${anchor ? `#${anchor}` : ""}`;
  if (/^(mailto:|#|https:\/\/github\.com\/vathidb\b)/.test(to)) return to;
  if (to.includes("tools/verify")) return "/docs/verifier";
  return null;
}

// A label that is only a file name, such as CRYPTOGRAPHY.md, reads as the page's name.
const named = (label: string, at: string) =>
  /^[\w./-]+(\.md|verify)$/.test(label)
    ? (docs.find((d) => docPath(d.slug) === at.split("#")[0])?.title ?? label)
    : label;

const links = (text: string) =>
  text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, to: string) => {
    const at = href(to);
    return at ? `[${named(label, at)}](${at})` : label;
  });

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => links(c.trim()));

// Turns one of the repo's markdown files into blocks: headings, paragraphs, lists, code and tables.
export function readMarkdown(file: string): Block[] {
  const lines = readFileSync(join(process.cwd(), "content/docs", file), "utf8").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  const take = (test: (l: string) => boolean) => {
    const got: string[] = [];
    while (i < lines.length && test(lines[i])) got.push(lines[i++]);
    return got;
  };
  while (i < lines.length) {
    const line = lines[i];
    const heading = line.match(/^(#{1,4}) (.*)/);
    const item = /^\s*([-*]|\d+\.) /;
    if (!line.trim() || line.startsWith("![")) i++;
    else if (heading) {
      i++;
      // The file's own title is the page title.
      if (heading[1].length > 1)
        blocks.push({ h: heading[2], level: heading[1].length as 2 | 3 | 4 });
    } else if (line.startsWith("```")) {
      const lang = line.slice(3).trim() || undefined;
      i++;
      const code = take((l) => !l.startsWith("```"));
      i++;
      blocks.push({ code: code.join("\n"), lang });
    } else if (line.startsWith("    ")) {
      const code = take((l) => l.startsWith("    ") || !l.trim());
      blocks.push({
        code: code
          .map((l) => l.slice(4))
          .join("\n")
          .trimEnd(),
      });
    } else if (line.startsWith("|")) {
      const rows = take((l) => l.startsWith("|")).filter((r) => !/^\|[\s:|-]+\|$/.test(r));
      blocks.push({ table: rows.map(cells) });
    } else if (item.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const list: string[] = [];
      take((l) => item.test(l) || /^\s+\S/.test(l)).forEach((l) =>
        item.test(l) ? list.push(l.replace(item, "")) : (list[list.length - 1] += ` ${l.trim()}`),
      );
      blocks.push({ list: list.map(links), ordered });
    } else {
      const text = [
        lines[i++],
        ...take((l) => !!l.trim() && !/^(#|```|\||\s*([-*]|\d+\.) )/.test(l)),
      ];
      blocks.push({ p: links(text.map((l) => l.replace(/^> ?/, "").trim()).join(" ")) });
    }
  }
  return blocks;
}
