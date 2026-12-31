import { site } from "@/lib/site";

const { repo } = site;

export const links = {
  repo,
  issues: `${repo}/issues`,
  docs: "/docs",
  start: "/docs/quick-start",
  changelog: "/docs/changelog",
  format: "/docs/file-format",
  threatModel: "/docs/threat-model",
  benchmarks: "/docs/benchmarks",
  security: "/docs/security-policy",
  mit: "/docs/license#mit-license",
  apache: "/docs/license#apache-license-2-0",
  commands: "/docs/documents",
  verifier: "/docs/verifier",
  sample: "/invoices.vathidb",
  coffee: site.support,
};
