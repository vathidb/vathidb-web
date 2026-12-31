// Tells Bing and other IndexNow engines about every page, only when the production branch is built.
import { readFileSync } from "node:fs";
import { site } from "../lib/site.ts";

const branch = process.env.CF_PAGES_BRANCH ?? process.env.WORKERS_CI_BRANCH ?? "";
if (branch !== "main") {
  console.log(`IndexNow: skipped (branch "${branch || "none"}" is not main)`);
  process.exit(0);
}
const host = new URL(site.url).host;
const body = {
  host,
  key: site.indexNowKey,
  keyLocation: `${site.url}/${site.indexNowKey}.txt`,
  // Every page the build put in the sitemap.
  urlList: [...readFileSync("out/sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => m[1],
  ),
};
try {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  console.log(`IndexNow: ${res.status} for ${body.urlList.length} page(s)`);
} catch (err) {
  // A failed ping must never fail the deploy.
  console.log(`IndexNow: not sent (${err.message})`);
}
