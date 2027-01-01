import { attacks } from "@/data/attacks";
import { questions } from "@/data/questions";
import { docPath, docs } from "@/data/docs";
import { pages } from "@/lib/pages";
import { site } from "@/lib/site";

// Text for AI tools, built from the same data as the page so it never goes stale.
const lastUpdated = () =>
  pages
    .map((p) => p.modified)
    .sort()
    .at(-1);

const docUrl = (slug: string) => `${site.url}${docPath(slug)}`;
const docsList = () =>
  docs.map((d) => `- [${d.title}](${docUrl(d.slug)}): ${d.description}`).join("\n");

export function llmsText(): string {
  return `# ${site.name}

> ${site.summary} ${site.status}

## Quick facts

- Category: embedded database, written in ${site.language}
- Version: ${site.version} (first public release ${site.released})
- Licence: ${site.license}; free and open source
- Source: ${site.repo}

## How to use

Add it to Cargo.toml (not on crates.io yet):

\`\`\`toml
[dependencies]
${site.install}
\`\`\`

## Docs

${docsList()}

## More

- [Full text for AI tools](${site.url}/llms-full.txt)
- [About VathiDB](${site.url}/about)
- [Brand facts](${site.url}/.well-known/brand-facts.json)
- [Source code](${site.repo})
- [Support the project](${site.support})

## Who makes it

${site.name} is made by ${site.maker}. Contact: ${site.contact}. Security reports: ${site.security}.
`;
}

export function llmsFullText(): string {
  const faq = questions.map(([q, a]) => `### ${q}\n\n${a}`).join("\n\n");
  const tests = attacks.map((t) => `- ${t.name}: ${t.result}`).join("\n");
  return `# ${site.name}

> ${site.tagline} ${site.description}

${site.summary}

- Status: ${site.status}
- Version: ${site.version}
- Licence: ${site.license}
- Source: ${site.repo}
- Security reports: ${site.security}
- Contact: ${site.contact}

## Tamper tests shown on the site (${attacks.length})

${tests}

## Frequently asked questions

${faq}

## Docs

${docsList()}
`;
}

export function brandFacts() {
  return {
    name: site.name,
    alternateNames: site.alternateNames,
    url: site.url,
    tagline: site.tagline,
    description: site.description,
    summary: site.summary,
    category: "Embedded database",
    maker: site.maker,
    releaseDate: site.released,
    price: "Free",
    install: site.install,
    language: site.language,
    license: site.license,
    version: site.version,
    status: site.status,
    source: site.repo,
    contact: site.contact,
    security: site.security,
    profiles: site.sameAs,
    support: site.support,
    lastUpdated: lastUpdated(),
  };
}

export function catalog() {
  return {
    name: site.name,
    url: site.url,
    pages: pages.map((p) => ({
      url: `${site.url}${p.path}`,
      modified: p.modified,
    })),
    docs: docs.map((d) => ({ title: d.title, url: docUrl(d.slug), about: d.description })),
    files: [
      "/llms.txt",
      "/llms-full.txt",
      "/.well-known/brand-facts.json",
      "/.well-known/security.txt",
      "/sitemap.xml",
    ].map((f) => `${site.url}${f}`),
  };
}
