// Facts about the site in one place, read by the metadata, structured data, llms files and scripts.
const repo = "https://github.com/vathidb/vathidb-rust";

export const site = {
  name: "VathiDB",
  alternateNames: ["vathidb", "Vathi DB"],
  url: "https://vathidb.com",
  title: "VathiDB: an encrypted database that catches tampering",
  tagline: "Your data, your keys, your proof.",
  description:
    "VathiDB is an encrypted database that signs every record. If someone edits the file without your keys, the next check finds it.",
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
  // Every page, with the date its content last changed, for the sitemap and IndexNow.
  pages: [
    { path: "/", modified: "2026-12-31" },
    { path: "/privacy", modified: "2026-12-31" },
  ],
  // Tag Manager loads every analytics tool, and only after the visitor says yes.
  tagManager: "GTM-M45JS2BZ",
  docs: [
    [
      "README",
      `${repo}/blob/main/README.md`,
      "what it does, the library example and the command line",
    ],
    [
      "Threat model",
      `${repo}/blob/main/docs/THREAT_MODEL.md`,
      "what it defends against and what it doesn't",
    ],
    ["Cryptography", `${repo}/blob/main/docs/CRYPTOGRAPHY.md`, "every algorithm used"],
    ["File format", `${repo}/blob/main/docs/FORMAT.md`, "every byte of the file"],
    ["Security policy", `${repo}/blob/main/SECURITY.md`, "how to report a vulnerability"],
    ["Architecture", `${repo}/blob/main/docs/ARCHITECTURE.md`, "how the pieces fit together"],
    [
      "Benchmarks",
      `${repo}/blob/main/docs/BENCHMARKS.md`,
      "baseline speed and the machine it was measured on",
    ],
  ] as [title: string, url: string, about: string][],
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
