import { site } from "@/lib/site";

// Sponsors write in to book a spot; there is no checkout on the site.
export const sponsorMail = `mailto:pooja@vathidb.com?subject=${encodeURIComponent("Sponsoring VathiDB")}`;

export type Sponsor = { name: string; tagline: string; logo: string; href: string };

// The hero panel's spots, in order; null shows an open spot.
export const spots: (Sponsor | null)[] = [
  {
    name: "Deliver Website",
    tagline: "Web design and development for startups",
    logo: "/sponsors/deliver-website.png",
    href: "https://deliverwebsite.com",
  },
  null,
];

// Sponsor links say where the visit came from.
export const tracked = (href: string) => {
  const url = new URL(href);
  url.searchParams.set("utm_source", "vathidb");
  url.searchParams.set("utm_medium", "sponsor");
  url.searchParams.set("utm_campaign", "homepage");
  return url.toString();
};

export const coffee = site.support;
