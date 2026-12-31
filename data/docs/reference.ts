import type { DocPage } from "./types";

// The Rust repo's own documents, shown word for word from content/docs.
export const reference: DocPage[] = [
  {
    slug: "vision",
    group: "Concepts",
    title: "Vision",
    file: "VISION.md",
    description:
      "What VathiDB is for, what it will never try to be, and why an encrypted, signed embedded database is built the way it is.",
  },
  {
    slug: "architecture",
    group: "Concepts",
    title: "Architecture",
    file: "ARCHITECTURE.md",
    description:
      "How VathiDB's pieces fit together: the modules, the record format and how data flows through the encrypted database on write and read.",
  },
  {
    slug: "cryptography",
    group: "Concepts",
    title: "Cryptography",
    file: "CRYPTOGRAPHY.md",
    description:
      "Every algorithm VathiDB uses, from AES-256-GCM-SIV and XChaCha20 to Ed25519 and ML-DSA, why each was chosen and the math behind it.",
  },
  {
    slug: "threat-model",
    group: "Reference",
    title: "Threat model",
    file: "THREAT_MODEL.md",
    description:
      "What VathiDB defends against and what it doesn't, including visible metadata and the limits of rollback protection.",
  },
  {
    slug: "file-format",
    group: "Reference",
    title: "File format",
    file: "FORMAT.md",
    description:
      "Every byte of a VathiDB file, version 8: frames, entries, records, Merkle roots and commit tags, with enough detail to write a second reader.",
  },
  {
    slug: "verifier",
    group: "Reference",
    title: "Independent verifier",
    file: "VERIFIER.md",
    description:
      "A second reader of VathiDB files, written in Python from the file format alone, that checks a file twice without a password.",
  },
  {
    slug: "benchmarks",
    group: "Reference",
    title: "Benchmarks",
    file: "BENCHMARKS.md",
    description:
      "VathiDB's baseline benchmarks for writes, reads, queries and verification of the encrypted database, with the machine they were measured on.",
  },
  {
    slug: "dependencies",
    group: "Reference",
    title: "Dependencies",
    file: "DEPENDENCIES.md",
    description:
      "Every library VathiDB ships with, why it is needed and who maintains it, checked for vulnerabilities, licences and sources on every change.",
  },
  {
    slug: "security-policy",
    group: "Project",
    title: "Security policy",
    file: "SECURITY.md",
    description:
      "VathiDB's security policy: which versions get security fixes, how to report a vulnerability privately and what happens after you report it.",
  },
  {
    slug: "contributing",
    group: "Project",
    title: "Contributing",
    file: "CONTRIBUTING.md",
    description:
      "How to contribute to VathiDB: the ground rules, branches, local checks and how a change goes from an idea to develop and then to a release.",
  },
  {
    slug: "code-of-conduct",
    group: "Project",
    title: "Code of conduct",
    file: "CODE_OF_CONDUCT.md",
    description:
      "VathiDB's code of conduct: how people treat each other in the community, what isn't accepted and how to report a problem to the maintainers.",
  },
  {
    slug: "license",
    group: "Project",
    title: "License",
    file: "LICENSE.md",
    description:
      "VathiDB's license: free and open source under your choice of the MIT License or the Apache License 2.0, with the full text of both licenses.",
  },
  {
    slug: "changelog",
    group: "Project",
    title: "Changelog",
    file: "CHANGELOG.md",
    description:
      "The VathiDB changelog: every notable change to the encrypted database, release by release, newest first, following semantic versioning.",
  },
];
