import type { Metadata } from "next";
import { docPath, docs } from "@/data/docs";
import type { DocPage } from "@/data/docs/types";
import { readMarkdown } from "@/lib/markdown";
import { shareBase, shareImages as images } from "@/lib/site";

export const blocksOf = (page: DocPage) => ("file" in page ? readMarkdown(page.file) : page.blocks);

export const findDoc = (slug: string) => docs.find((d) => d.slug === slug);

// Title, description, canonical link and share card for one docs page.
export function docMetadata({ slug, title, description }: DocPage): Metadata {
  const url = docPath(slug);
  // The docs home stays plainly "Docs", so the homepage is the main page for the name VathiDB.
  const full = slug ? `${title} | VathiDB docs` : "Docs | VathiDB";
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: url },
    openGraph: { ...shareBase, type: "article", url, title: full, description },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}
