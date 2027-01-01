// Facts about the site in one place, read by the metadata, structured data, llms files and scripts.
const repo = "https://github.com/vathidb/vathidb-rust";

export const site = {
  name: "VathiDB",
  alternateNames: ["Vathi DB", "vathidb"],
  url: "https://vathidb.com",
  title: "VathiDB: Encrypted database that catches tampering",
  tagline: "Your data, your keys, your proof.",
  description:
    "VathiDB is an encrypted embedded database for Rust that signs every record. If someone edits the file without your keys, the next check finds it.",
  maker: "Pooja Gosika",
  released: "2027-01-01",
  install: 'vathidb = { git = "https://github.com/vathidb/vathidb-rust", branch = "main" }',
  summary:
    "An embedded database written in Rust. Every record is encrypted with AES-256-GCM-SIV inside XChaCha20-Poly1305, signed with Ed25519 and ML-DSA, and hash-chained, so a file edited without the keys is caught at the next check.",
  status: "Preview release. Not independently audited; do not store real secrets yet.",
  version: "0.9.0",
  license: "MIT OR Apache-2.0",
  language: "Rust",
  repo,
  org: "https://github.com/vathidb",
  contact: "contact@vathidb.com",
  security: "security@vathidb.com",
  support: "https://buymeacoffee.com/vathidb",
  sameAs: ["https://github.com/vathidb", repo],
  indexNowKey: "50f106eb8de8cea9308144fff9a247f8",
  // Pages outside the docs, with the date their content last changed; lib/pages.ts adds the docs.
  pages: [
    { path: "/", modified: "2027-01-01" },
    { path: "/about", modified: "2027-01-01" },
    { path: "/privacy", modified: "2026-12-31" },
  ],
  // Tag Manager loads every analytics tool, and only after the visitor says yes.
  tagManager: "GTM-M45JS2BZ",
} as const;

// Given to every page: a page's own openGraph replaces the inherited share image.
export const shareImages = [
  {
    url: "/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: site.title,
    type: "image/png",
  },
];

// Given to every page's openGraph, which replaces the layout's rather than adding to it.
export const shareBase = { siteName: site.name, locale: "en_US", images: shareImages };
