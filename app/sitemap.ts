import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return site.pages.map((p) => ({
    url: `${site.url}${p.path}`,
    lastModified: p.modified,
    changeFrequency: "weekly",
    priority: p.path === "/" ? 1 : 0.7,
    images: [`${site.url}/opengraph-image.png`],
  }));
}
