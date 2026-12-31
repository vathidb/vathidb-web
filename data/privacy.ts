// The privacy page's text: what runs, when, and what each tool keeps.
export const updated = "31 December 2026";

export const sections: { title: string; body: string[] }[] = [
  {
    title: "Without your yes",
    body: [
      "VathiDB is a security project, so this site collects as little as it can. Until you choose Allow analytics, no analytics tool runs and no analytics cookie is set.",
      "Google Tag Manager loads on every visit so it can read your choice. While analytics is off, Google Analytics sets no cookies and sends only cookieless signals that carry no identifier.",
      "The site is hosted on Cloudflare, which handles your IP address to deliver pages and block attacks. We run no ads, use no advertising pixels and sell nothing about you.",
    ],
  },
  {
    title: "With your yes",
    body: [
      "Google Analytics counts visits and pages. Google signals and data sharing with Google are off, and data is kept for 14 months.",
      "Microsoft Clarity shows where people click and scroll, with sensitive text masked.",
      "PostHog, hosted in the EU, shows how people use the page. It records sessions with all text, images and form fields masked, discards your IP address and keeps recordings for 30 days.",
    ],
  },
  {
    title: "Changing your mind",
    body: [
      "Choose Cookie Settings at the bottom of any page to change your answer. Saying no after a yes reloads the page, so no tool keeps running.",
      "Your choice is stored only in this browser, under the name vathidb-analytics. Clearing your browser's site data removes it, and the site asks again.",
    ],
  },
  {
    title: "Your rights and contact",
    body: [
      "You can ask what we hold about you, or ask us to delete it, by writing to contact@vathidb.com. To report a security problem, write to security@vathidb.com.",
      "If this page changes, the date below changes with it.",
    ],
  },
];

// Set only after you allow analytics, except the first, which holds your answer.
export const cookies: [name: string, from: string, why: string, kept: string][] = [
  ["vathidb-analytics", "This site", "Remembers your analytics choice", "Until you clear it"],
  ["_ga, _ga_*", "Google Analytics", "Tells visits apart", "Up to 2 years"],
  ["_clck, _clsk", "Microsoft Clarity", "Links pages in one visit", "1 year, 1 day"],
  ["ph_*_posthog", "PostHog", "Links pages in one visit", "1 year"],
];
