import { docPath, docs } from "@/data/docs";
import { site } from "@/lib/site";

// The date the docs last changed, for the sitemap.
const docsModified = "2026-12-31";

// Every page on the site, for the sitemap and the files for AI tools.
export const pages = [
  ...site.pages,
  ...docs.map((d) => ({ path: docPath(d.slug), modified: docsModified })),
];
