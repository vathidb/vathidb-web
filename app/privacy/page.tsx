import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { cookies, sections, updated } from "@/data/privacy";
import { shareBase, shareImages as images, site } from "@/lib/site";

const title = "Privacy and cookie policy";
const description =
  "How the VathiDB website handles your privacy: no analytics until you say yes, what each tool keeps, and how to change your mind.";

const page = {
  "@type": "WebPage",
  "@id": `${site.url}/privacy#page`,
  url: `${site.url}/privacy`,
  name: title,
  description,
  isPartOf: { "@id": `${site.url}/#site` },
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { ...shareBase, type: "website", url: "/privacy", title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function Privacy() {
  return (
    <div className="relative isolate overflow-x-clip">
      <JsonLd items={[page]} />
      <Header />
      <main className="page-width pt-36 md:pt-48">
        <article className="max-w-[68ch]">
          <h1 className="text-display text-balance">{title}</h1>
          <p className="mt-6 text-lead opacity-80">{description}</p>
          {sections.map(({ title, body }) => (
            <section key={title} className="mt-12">
              <h2 className="text-heading">{title}</h2>
              {body.map((p) => (
                <p key={p} className="mt-4 text-lead text-pretty opacity-80">
                  {p}
                </p>
              ))}
            </section>
          ))}
          <section id="cookies" className="mt-12">
            <h2 className="text-heading">Cookies and storage</h2>
            <table className="mt-6 w-full text-left text-small">
              <thead className="opacity-65">
                <tr>
                  {["Name", "From", "Why", "Kept"].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      className="border-b border-paper/15 py-2 pr-4 font-normal"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cookies.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell) => (
                      <td key={cell} className="border-b border-paper/10 py-2 pr-4 align-top">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <p className="mt-12 text-small opacity-65">Last updated {updated}.</p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
