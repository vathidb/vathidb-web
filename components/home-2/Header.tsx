import { Logo } from "@/components/home-2/Logo";
import { links } from "@/lib/links";
import { ButtonLink } from "./ButtonLink";
import { Menu } from "./Menu";
import { pageLinks } from "./pageLinks";

export function Header() {
  return (
    <header className="page-width absolute inset-x-0 top-0 z-50 flex items-center pt-6 text-small md:pt-10">
      <div className="relative z-1">
        <Logo size="h-5 md:h-5.5" />
      </div>
      <nav aria-label="Main" className="ml-auto flex items-center gap-4 md:gap-10">
        <ul className="flex gap-10 max-md:hidden">
          {pageLinks.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                className="inline-flex min-h-11 items-center whitespace-nowrap draw-line"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 max-md:hidden">
          <ButtonLink href={links.coffee} label="Buy me a coffee" look="outline" />
          <ButtonLink href={links.repo} label="GitHub" />
        </div>
        <Menu />
      </nav>
    </header>
  );
}
