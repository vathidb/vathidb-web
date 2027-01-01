import { Credits } from "@/components/Credits";
import { CookieSettings } from "@/components/CookieSettings";
import { links } from "@/lib/links";
import { FinalCall } from "./FinalCall";
import { FooterLinks } from "./FooterLinks";
import { Notice } from "./Notice";
import { pageLinks } from "./pageLinks";

const columns = [
  { title: "Product", items: pageLinks },
  {
    title: "Learn",
    items: [
      { label: "Threat Model", href: links.threatModel },
      { label: "Commands", href: links.commands },
      { label: "Code Example", href: links.start },
      { label: "Separate Checker", href: links.verifier },
    ],
  },
  {
    title: "Community",
    items: [
      { label: "GitHub", href: links.repo },
      { label: "Ask a Question", href: links.issues },
      { label: "Sponsors", href: "/#sponsors" },
    ],
  },
  {
    title: "License",
    items: [
      { label: "MIT", href: links.mit },
      { label: "Apache 2.0", href: links.apache },
    ],
  },
];

const menu = [
  { label: "Contact", href: "mailto:contact@vathidb.com" },
  { label: "Docs", href: links.docs },
  { label: "File Format", href: links.format },
  { label: "Benchmarks", href: links.benchmarks },
  { label: "Changelog", href: links.changelog },
  { label: "Security Policy", href: links.security },
  { label: "About", href: "/about" },
  { label: "Privacy", href: "/privacy" },
  { label: "Buy Me a Coffee", href: links.coffee },
];

export function Footer() {
  return (
    <footer>
      <div aria-hidden className="h-40 bg-linear-to-b from-transparent to-night md:h-60" />
      <div className="overflow-clip pb-5 md:pb-8">
        <div className="page-width">
          <FinalCall />
          {/* Below the panel the page stays black, however tall the screen. */}
          <div className="relative bg-night shadow-[0_100vmax_0_100vmax_var(--color-night)]">
            <Notice />
            <div className="relative mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:mt-14 md:grid-cols-4">
              {columns.map(({ title, items }) => (
                <nav key={title} aria-label={title}>
                  <p className="text-small opacity-65">{title}</p>
                  <FooterLinks items={items} className="mt-2 flex-col text-lead font-normal" />
                </nav>
              ))}
            </div>
            <div className="relative mt-12 flex flex-wrap items-center justify-between gap-x-8 border-t border-paper/15 pt-4 text-small md:mt-16">
              <p>© 2026 VathiDB</p>
              <nav aria-label="Documents">
                <FooterLinks
                  items={menu}
                  extra={<CookieSettings />}
                  className="flex-wrap gap-x-6 md:gap-x-10"
                />
              </nav>
            </div>
            <Credits className="relative mt-6 text-small" linkColour="text-sky" />
          </div>
        </div>
      </div>
    </footer>
  );
}
