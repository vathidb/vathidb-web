import { brandFacts, catalog, llmsFullText, llmsText } from "@/lib/ai";
import { site } from "@/lib/site";

const text = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });

// Files for AI tools and search engines, built once at build time from the same data as the page.
const files: Record<string, () => Response> = {
  "llms.txt": () => text(llmsText()),
  "llms-full.txt": () => text(llmsFullText()),
  "catalog.json": () => Response.json(catalog()),
  ".well-known/brand-facts.json": () => Response.json(brandFacts()),
  // IndexNow fetches this to check that the site owns the key it pings with.
  [`${site.indexNowKey}.txt`]: () => text(site.indexNowKey),
};

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(files).map((path) => ({ file: path.split("/") }));
}

export async function GET(_: Request, { params }: RouteContext<"/[...file]">) {
  const { file } = await params;
  return files[file.join("/")]();
}
