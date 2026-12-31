import { site } from "@/lib/site";

const repo = "https://github.com/vathidb/vathidb-rust";

export const links = {
  repo,
  issues: `${repo}/issues`,
  docs: `${repo}#documents`,
  start: `${repo}#use-as-a-library`,
  changelog: `${repo}/blob/main/CHANGELOG.md`,
  format: `${repo}/blob/main/docs/FORMAT.md`,
  threatModel: `${repo}/blob/main/docs/THREAT_MODEL.md`,
  benchmarks: `${repo}/blob/main/docs/BENCHMARKS.md`,
  security: `${repo}/blob/main/SECURITY.md`,
  mit: `${repo}/blob/main/LICENSE-MIT`,
  apache: `${repo}/blob/main/LICENSE-APACHE`,
  commands: `${repo}#command-line`,
  verifier: `${repo}/tree/main/tools/verify`,
  sample: "/invoices.vathidb",
  coffee: site.support,
};
