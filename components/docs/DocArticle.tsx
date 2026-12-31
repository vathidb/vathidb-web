import Link from "next/link";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { docPath, docs, headingId } from "@/data/docs";
import type { DocPage } from "@/data/docs/types";
import { blocksOf } from "@/lib/docs";
import { site } from "@/lib/site";
import { Blocks } from "./Blocks";
import { DocsNav } from "./DocsNav";
import { RichText } from "./RichText";

// A docs page: the sidebar, the content, "On this page" and the previous and next pages.
export function DocArticle({ page }: { page: DocPage }) {
  const blocks = blocksOf(page);
  const sections = blocks.flatMap((b) => ("h" in b && (b.level ?? 2) === 2 ? [b.h] : []));
  const at = docs.indexOf(page);
  const [before, after] = [docs[at - 1], docs[at + 1]];
  const trail = [
    { name: "Home", path: "/" },
    { name: "Docs", path: "/docs" },
    ...(page.slug ? [{ name: page.title, path: docPath(page.slug) }] : []),
  ];
  const crumbs = {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${site.url}${t.path}`,
    })),
  };
  const data = {
    "@type": "TechArticle",
    "@id": `${site.url}${docPath(page.slug)}#page`,
    url: `${site.url}${docPath(page.slug)}`,
    headline: page.title,
    description: page.description,
    isPartOf: { "@id": `${site.url}/#site` },
  };

  return (
    <div className="relative isolate overflow-x-clip">
      <JsonLd items={[data, crumbs]} />
      <Header />
      <div className="page-width grid gap-10 pt-32 md:grid-cols-[13rem_1fr] md:pt-40 xl:grid-cols-[13rem_1fr_12rem]">
        <details className="md:hidden">
          <summary className="cursor-pointer text-small">Docs menu</summary>
          <div className="mt-4">
            <DocsNav current={page.slug} />
          </div>
        </details>
        <aside className="max-md:hidden">
          <div className="sticky top-24">
            <DocsNav current={page.slug} />
          </div>
        </aside>
        <main className="min-w-0 max-w-[72ch] text-lead">
          <nav aria-label="Breadcrumb" className="text-small">
            <ol className="flex flex-wrap items-center gap-2 opacity-60">
              {trail.map((t, i) => (
                <li key={t.path} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {i < trail.length - 1 ? (
                    <Link href={t.path} className="hover:opacity-100 hover:text-sky">
                      {t.name}
                    </Link>
                  ) : (
                    <span aria-current="page">{t.name}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-2 text-display">{page.title}</h1>
          <p className="mt-4 opacity-80">{page.description}</p>
          <Blocks blocks={blocks} />
          <nav
            aria-label="Previous and next"
            className="mt-16 grid gap-4 border-t border-paper/15 pt-6 text-small sm:grid-cols-2"
          >
            {before && (
              <Link href={docPath(before.slug)} className="flex items-center gap-2 hover:text-sky">
                <LuArrowLeft aria-hidden /> {before.title}
              </Link>
            )}
            {after && (
              <Link
                href={docPath(after.slug)}
                className="flex items-center justify-end gap-2 hover:text-sky sm:col-start-2"
              >
                {after.title} <LuArrowRight aria-hidden />
              </Link>
            )}
          </nav>
        </main>
        {sections.length > 1 && (
          <aside className="max-xl:hidden">
            <nav aria-label="On this page" className="sticky top-24 text-small">
              <p className="mb-2 opacity-60">On this page</p>
              <ul className="space-y-2">
                {sections.map((s) => (
                  <li key={s}>
                    <a href={`#${headingId(s)}`} className="opacity-75 hover:opacity-100">
                      <RichText text={s} />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
      </div>
      <Footer />
    </div>
  );
}
