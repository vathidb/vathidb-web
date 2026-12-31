import type { MetadataRoute } from "next";
import { pages } from "@/lib/pages";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({
    url: `${site.url}${p.path}`,
    lastModified: p.modified,
    changeFrequency: "weekly",
    priority: p.path === "/" ? 1 : 0.7,
    images: [`${site.url}/opengraph-image.png`],
  }));
}
