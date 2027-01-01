// Grades every exported page in out/ for search: title, description, keyphrase, canonical, social tags, structured data, alt text.
import { readFileSync, readdirSync, existsSync } from "node:fs";

const keyphrases = JSON.parse(readFileSync("seo-keyphrases.json", "utf8"));
// Every exported page except Next's own error pages, as [url path, file].
const pages = existsSync("out")
  ? readdirSync("out", { recursive: true })
      .filter((f) => f.endsWith(".html") && !/(^|\/)_|404/.test(f))
      .map((f) => f.replaceAll("\\", "/"))
      .map((f) => [`/${f.replace(/(^|\/)?index\.html$/, "").replace(/\.html$/, "")}`, `out/${f}`])
  : [];
const text = (s) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
const meta = (html, attr, name) =>
  html.match(new RegExp(`<meta[^>]*${attr}="${name}"[^>]*content="([^"]*)"`))?.[1] ?? "";

let failed = 0;
if (pages.length === 0) {
  console.log("✗ no pages in out/; run pnpm build first");
  process.exit(1);
}
for (const [path, file] of pages) {
  const html = readFileSync(file, "utf8");
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
  const title = text(html.match(/<title>(.*?)<\/title>/s)?.[1] ?? "");
  const description = meta(html, "name", "description");
  const h1s = [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)].map((m) => text(m[1]));
  const phrase = (keyphrases[path] ?? "").toLowerCase();
  const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  const parses =
    ld.length > 0 &&
    ld.every((m) => {
      try {
        JSON.parse(m[1]);
        return true;
      } catch {
        return false;
      }
    });
  const words = text(html.replace(/<(script|style)[^>]*>.*?<\/\1>/gs, "")).split(" ").length;
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  // [check, passed, error (true) or warning (false)]
  const checks = [
    [
      `title is 30–60 characters (${title.length})`,
      title.length >= 30 && title.length <= 60,
      false,
    ],
    [
      `description is 120–155 characters (${description.length})`,
      description.length >= 120 && description.length <= 155,
      false,
    ],
    ["exactly one h1", h1s.length === 1, true],
    [`keyphrase "${phrase}" is set`, phrase !== "", true],
    ["keyphrase in the title", title.toLowerCase().includes(phrase), false],
    ["keyphrase in the h1", h1s.some((h) => h.toLowerCase().includes(phrase)), false],
    ["keyphrase in the description", description.toLowerCase().includes(phrase), false],
    ["canonical link", /<link rel="canonical" href="https:\/\/vathidb\.com/.test(html), true],
    ["share image", meta(html, "property", "og:image") !== "", true],
    ["description ends on a finished sentence", /[.!?]$/.test(description), false],
    ["social card", meta(html, "name", "twitter:card") !== "", true],
    [`300+ words (${words})`, words >= 300, false],
    ["structured data parses", parses, true],
    [`every image has alt text (${imgs.length} images)`, imgs.every((i) => /\balt=/.test(i)), true],
    ["page language set", /<html[^>]*\blang="/.test(html), true],
  ];
  console.log(`\n${path}`);
  for (const [name, ok, error] of checks) {
    console.log(`  ${ok ? "✓" : error ? "✗" : "!"} ${name}`);
    if (!ok && error) failed++;
  }
}
console.log(failed ? `\n${failed} check(s) failed` : "\nNo errors (! marks advice)");
process.exit(failed ? 1 : 0);
