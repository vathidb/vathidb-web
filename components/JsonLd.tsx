import { questions } from "@/data/questions";
import { site } from "@/lib/site";

// Structured data for search engines: who makes VathiDB, on every page.
const base = [
  {
    "@type": "Organization",
    "@id": `${site.url}/#org`,
    name: site.name,
    alternateName: site.alternateNames,
    url: site.url,
    logo: `${site.url}/icons/512.png`,
    email: site.contact,
    sameAs: site.sameAs,
  },
];

// The homepage adds the site's name for search results, the software and its FAQ.
export const homeData = [
  {
    "@type": "WebSite",
    "@id": `${site.url}/#site`,
    name: site.name,
    alternateName: site.alternateNames,
    url: `${site.url}/`,
    publisher: { "@id": `${site.url}/#org` },
  },
  {
    "@type": "SoftwareApplication",
    name: site.name,
    description: site.summary,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, macOS, Windows",
    softwareVersion: site.version,
    license: `${site.url}/docs/license`,
    codeRepository: site.repo,
    programmingLanguage: site.language,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": `${site.url}/#org` },
  },
  {
    "@type": "FAQPage",
    mainEntity: questions.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  },
];

export function JsonLd({ items }: { items: object[] }) {
  const graph = { "@context": "https://schema.org", "@graph": [...base, ...items] };
  // "<" is escaped so no text in the data can close the script tag.
  const json = JSON.stringify(graph).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
