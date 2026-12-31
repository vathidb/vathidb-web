import type { DocPage } from "./types";

export const operations: DocPage = {
  slug: "operations",
  group: "Guides",
  title: "Verify, back up and repair",
  description:
    "Check a database for tampering, watch it in the background, keep tested backups, repair it after a crash and monitor its health.",
  blocks: [
    { h: "Verify" },
    {
      p: "`verify` checks the hash chain and every signature. With `--full` it ignores the checkpoint, rebuilds the index from every record and compares the two.",
    },
    {
      code: `vathidb verify db
vathidb verify db --full`,
      lang: "sh",
    },
    { h: "Watch in the background" },
    {
      p: "`watch` re-checks the chain and signatures against the signers in the file. It needs no password, so it can run on a machine that never sees one.",
    },
    {
      code: `vathidb watch db          # every 60 seconds; stops at the first problem
vathidb watch db --once   # one check, for scripts and cron`,
      lang: "sh",
    },
    { h: "Backups" },
    {
      p: "`backup` saves a verified copy only when the database changed and keeps the newest ones. `restore-test` proves the newest backup restores with a valid chain.",
    },
    {
      code: `vathidb backup db backups --keep 7
vathidb restore-test backups`,
      lang: "sh",
    },
    {
      p: "Putting a backup back looks like an old copy, because the database remembers newer writes. Accept it on purpose:",
    },
    {
      code: "cp backups/db.<time>.vathidb-backup db && vathidb accept-restore db",
      lang: "sh",
    },
    {
      p: "Renewals and the subject keyring are saved beside each backup as `<backup>.renewals` and `<backup>.subjects`; copy them to `db.renewals` and `db.subjects` too.",
    },
    { h: "Repair after a crash" },
    {
      p: "If a crash leaves damage that open can't pass over, `repair` cuts the file back to the last good commit. It needs no password.",
    },
    { code: "vathidb repair db", lang: "sh" },
    { h: "Health and keys" },
    {
      code: `# File permissions, leftover temp files, size limit, backup freshness
vathidb health db --max-bytes 1000000000 --backups backups
# Recovery key present, Argon2id strength, key file private and kept apart
vathidb --key-file ~/db.key key-check db`,
      lang: "sh",
    },
    { h: "Watch who signs" },
    {
      p: "`signer-check` reports new signers, replaced keys and records per signer since the last run. `--allow` pins who may sign: one 64-digit hex key per line, and `#` starts a comment.",
    },
    {
      code: `vathidb signer-check db --list > signers.txt
vathidb signer-check db --allow signers.txt`,
      lang: "sh",
    },
    { h: "Tamper drill" },
    {
      p: "`tamper-drill` attacks an in-memory copy with bit flips, edited records, old copies and cut-off files, and checks every change is caught. Your file isn't touched.",
    },
    { code: "vathidb tamper-drill db --rounds 200", lang: "sh" },
  ],
};
