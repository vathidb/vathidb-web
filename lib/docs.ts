import type { Metadata } from "next";
import { docPath, docs } from "@/data/docs";
import type { DocPage } from "@/data/docs/types";
import { readMarkdown } from "@/lib/markdown";
import { shareImages as images } from "@/lib/site";

export const blocksOf = (page: DocPage) => ("file" in page ? readMarkdown(page.file) : page.blocks);

export const findDoc = (slug: string) => docs.find((d) => d.slug === slug);

// Title, description, canonical link and share card for one docs page.
export function docMetadata({ slug, title, description }: DocPage): Metadata {
  const url = docPath(slug);
  const full = `${title} · VathiDB docs`;
  return {
    title: full,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: full, description, images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}
