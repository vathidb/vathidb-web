import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { brandFacts } from "@/lib/ai";
import { links } from "@/lib/links";
import { shareBase, shareImages as images, site } from "@/lib/site";

const title = "About VathiDB: who makes it and what it is";
const description =
  "About VathiDB: facts on the free encrypted database written in Rust, who makes it, its licence, version and where to find the source code.";

const page = {
  "@type": "AboutPage",
  "@id": `${site.url}/about#page`,
  url: `${site.url}/about`,
  name: title,
  description,
  isPartOf: { "@id": `${site.url}/#site` },
  about: { "@id": `${site.url}/#org` },
};

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/about" },
  openGraph: { ...shareBase, type: "website", url: "/about", title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function About() {
  const facts = brandFacts();
  const rows: [string, string][] = [
    ["Name", facts.name],
    ["Category", `${facts.category}, written in ${facts.language}`],
    ["Version", facts.version],
    ["First public release", facts.releaseDate],
    ["Licence", `${facts.license}, free and open source`],
    ["Price", facts.price],
    ["Made by", facts.maker],
    ["Status", facts.status],
  ];
  const find = [
    { label: "Source code on GitHub", href: facts.source },
    { label: "Documentation", href: links.docs },
    { label: "Quick start", href: links.start },
    { label: "Threat model", href: links.threatModel },
    { label: "Security policy", href: links.security },
    { label: "Text for AI tools (llms.txt)", href: "/llms.txt" },
    { label: "Brand facts (JSON)", href: "/.well-known/brand-facts.json" },
  ];
  return (
    <div className="relative isolate overflow-x-clip">
      <JsonLd items={[page]} />
      <Header />
      <main className="page-width pt-36 md:pt-48">
        <article className="max-w-[68ch]">
          <h1 className="text-display text-balance">About VathiDB</h1>
          <p className="mt-6 text-lead text-pretty opacity-80">{facts.description}</p>
          <section className="mt-12">
            <h2 className="text-heading">What it is</h2>
            <p className="mt-4 text-lead text-pretty opacity-80">{facts.summary}</p>
            <p className="mt-4 text-lead text-pretty opacity-80">
              VathiDB is a library you add to a Rust program. It keeps your data in a single file.
              The file is unreadable without your keys, and any change made without them is found
              the next time the file is checked. Your data, your keys, your proof.
            </p>
          </section>
          <section className="mt-12">
            <h2 className="text-heading">Facts</h2>
            <dl className="mt-6 text-small">
              {rows.map(([name, value]) => (
                <div
                  key={name}
                  className="grid gap-1 border-b border-paper/10 py-3 sm:grid-cols-[12rem_1fr]"
                >
                  <dt className="opacity-65">{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="mt-12">
            <h2 className="text-heading">Who makes it</h2>
            <p className="mt-4 text-lead text-pretty opacity-80">
              VathiDB is made by {facts.maker}. It is open source and free to use. For questions
              write to {facts.contact}. To report a security problem write to {facts.security}; the
              security policy explains how reports are handled.
            </p>
          </section>
          <section className="mt-12">
            <h2 className="text-heading">Where to find it</h2>
            <ul className="mt-4 text-lead">
              {find.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} className="inline-flex min-h-11 items-center draw-line">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <p className="mt-12 text-small opacity-65">
            Facts last checked {facts.lastUpdated}. This is a preview release and has not been
            independently audited.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
