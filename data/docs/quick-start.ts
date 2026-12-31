import { site } from "@/lib/site";
import type { DocPage } from "./types";

export const quickStart: DocPage = {
  slug: "quick-start",
  group: "Get started",
  title: "Quick start",
  description:
    "A quick start for VathiDB: add it to a Rust project, open an encrypted database, save a document and prove a record is in it, in a few lines.",
  blocks: [
    { h: "Add it to your project" },
    {
      p: "VathiDB isn't on crates.io yet. Add it from the repository in your `Cargo.toml`:",
    },
    { code: `[dependencies]\n${site.install}`, lang: "toml" },
    { h: "Open a database and save a document" },
    {
      p: "`Store::open` creates the file the first time and opens it after that. The owner's identity signs every record you write.",
    },
    {
      code: `use vathidb::Store;

let mut db = Store::open("people.vathidb", b"four random words, kept secret")?;
let pooja = db.owner_identity();
db.insert(&pooja, "people", "pooja", br#"{"name":"Pooja Gosika"}"#)?;
let doc = db.get_doc("people", "pooja")?;`,
      lang: "rust",
    },
    { h: "Prove a record is in the database" },
    {
      p: "Every commit stores a Merkle root over all records. A proof shows one record is included, using only a few hashes.",
    },
    {
      code: `use vathidb::merkle::verify_inclusion;

let proof = db.prove_record(0)?;
let size = db.len() as u64;
assert!(verify_inclusion(&db.record_hash(0)?, &proof, (0, size), &db.merkle_root()));`,
      lang: "rust",
    },
    { h: "Use the command line" },
    {
      p: "Build the `vathidb` command from a clone of the repository. The examples in these docs call it `vathidb`; put `target/release` on your PATH, or run it as `cargo run --bin vathidb --`.",
    },
    {
      code: `git clone ${site.repo}
cd vathidb-rust
cargo build --release --bin vathidb`,
      lang: "sh",
    },
    {
      p: "It asks for the password, twice for a new database. In scripts, pipe the password on stdin:",
    },
    {
      code: `vathidb insert db users pooja '{"name":"Pooja"}'
vathidb verify db
echo "$PASSWORD" | vathidb doc db users pooja`,
      lang: "sh",
    },
    { h: "Try the sample file" },
    {
      p: "The site has a real database file with three invoices. Its password is `sample-file-open-to-all-742`. Verify it, change any byte, and verify it again.",
    },
    { code: "vathidb watch invoices.vathidb --once", lang: "sh" },
  ],
};
