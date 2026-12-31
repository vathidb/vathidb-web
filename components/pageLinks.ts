import { links } from "@/lib/links";

export const pageLinks = [
  // Real pages, not homepage anchors, so search engines can list them as sitelinks.
  { label: "Get Started", href: links.start },
  { label: "Security", href: links.threatModel },
  { label: "Docs", href: links.docs },
  { label: "FAQ", href: "/#questions" },
];
