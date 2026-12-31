import type { DocPage } from "./types";

export const introduction: DocPage = {
  slug: "",
  group: "Get started",
  title: "Introduction",
  description:
    "VathiDB is an encrypted database written in Rust. Every record is encrypted, signed and hash-chained, so changes made without your keys are caught.",
  blocks: [
    {
      p: "VathiDB is an encrypted, append-only record store written in Rust. It runs inside your program, like a library, and keeps everything in one file. There is no server to set up.",
    },
    {
      p: "Encrypted so only you can read it. Signed so changes without your keys are caught. Post-quantum, so it stays that way.",
    },
    { h: "How it works" },
    {
      list: [
        "Records are optionally compressed, padded, then encrypted with AES-256-GCM-SIV inside XChaCha20-Poly1305.",
        "Every new record is signed with Ed25519 and ML-DSA (FIPS 204), and optionally SLH-DSA (FIPS 205). A forger has to break both signatures.",
        "Records form a hash chain, and every commit stores a Merkle root over all records, so one record's inclusion can be proved with a few hashes.",
        "Passwords are stretched with Argon2id. A key file, a recovery key, members' post-quantum keys or a hardware device can open the database too.",
      ],
    },
    { h: "What you can do with it" },
    {
      list: [
        "Store JSON documents in collections and read them back by key.",
        "Filter, join, group, count, sort and pick fields, with `find` or a small SQL subset.",
        "Search text, most relevant first.",
        "Read any document as it stood at an earlier point or time.",
        "Verify the whole file, back it up, test the backup and repair it after a crash.",
      ],
    },
    { h: "Status" },
    {
      p: "VathiDB 0.9 is a preview. It has not had an independent security audit, so don't store real secrets in it yet. The file format may still change before 1.0, and every change keeps older files opening.",
    },
    {
      p: "There is no server and no back door. Lose the password, the recovery key and the key file, and the data is gone, by design.",
    },
  ],
};
