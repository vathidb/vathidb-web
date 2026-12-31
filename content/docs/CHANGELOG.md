# Changelog

All notable changes are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning: [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.9.0] - 2027-01-01

### Added

- A FIPS profile: `Store::options().fips()` creates a database that uses PBKDF2-HMAC-SHA256 (600,000 rounds) for passwords and AES-256-GCM for both encryption layers (cipher label `aes-256-gcm+aes-256-gcm`), so every algorithm it uses is FIPS-approved. `Store::is_fips` reports it. PBKDF2 is weaker against password guessing than Argon2id. Earlier versions refuse such a file.
- Encrypted witness connections: every request to a rollback witness and its answer travel encrypted under ML-KEM-1024 (FIPS 203) with keys for that connection only, and a pinned client checks the witness's Ed25519 and ML-DSA-65 signature on the exchange. Someone on the network no longer sees which databases are anchored or their anchors. On by default; `WitnessAnchor::plain` talks to a witness from before this change, which should be updated first.
- Members: another person opens the database with their own ML-KEM-1024 member key (FIPS 203) instead of the password. `MemberKey` and `MemberPublicKey`, `Store::add_member`, `remove_members` and `OpenOptions::open_with_member_key`; in the CLI `member-key`, `add-member`, `remove-members` and `--member-key`. A member can read and write; only the password changes who can open it. Member slots use key slot kind 3 with the ML-KEM ciphertext; files without members are unchanged. `rotate_keys` removes members.
- Keys held by a hardware token, HSM or key server: `KeyFile::from_service` turns a device's answer to a challenge into the second secret, `crypto::KeyCommand` reaches the device through a program, and the CLI has `use-key-command` and `--key-command`. Setting one up needs a recovery key and asks the device twice (`KeyFile::enrol_service`), so a device whose answer changes is refused. A program has 120 seconds to answer, and the key keeper waits at most 5 seconds per pass. The file format does not change.
- Kani proofs on the verify path, for all inputs in bounds: a picked record time never goes back or far ahead, a binary field never reads past its input, and the constant-time tag comparison equals plain equality.
- Write permissions: `Store::grant` limits a trusted signer to documents in chosen collections from the next record on. Grants are log entries sealed by every commit tag, checked on each write and again when the database opens. A new entry kind holds them, so earlier versions refuse a file that has one.
- Completeness proofs: `Store::prove_query` proves that a query on an indexed field returned every matching document, with a B+ tree range proof under the owner's signed index root; `QueryProof::verify` checks it.
- A public transparency log: `vathidb publish` (`Store::publish`) appends signed checkpoints with consistency proofs to a folder, and `vathidb check-log` (`witness::public_log::check`) checks the whole history with the verifier key alone, catching a rewritten or forked history.
- Renewable proofs: `vathidb renew` (`Store::renew`) re-signs the Merkle root over every record with the owner's keys and SLH-DSA-SHA2-256s, so older records stay provable if a signature algorithm weakens later; `vathidb verify` checks every renewal.
- Witnesses on the open standard: `vathidb checkpoint` (`Store::signed_checkpoint`) prints the state as a C2SP signed-note checkpoint with its verifier key, witness Ed25519 cosignatures are C2SP checkpoint cosignatures that append to it as note lines, and `vathidb witness-vkey` prints a witness's verifier key. The witness wire format gains a `time` field.
- An independent verifier: `tools/verify/vathidb_verify.py`, written in Python from `docs/FORMAT.md` with only the standard library, checks a file's frames, hash chain, Ed25519 signatures, signers, signed times and Merkle roots without the password or any vathidb code.
- Crypto-shredding: `Store::put_for(subject, ..)` encrypts a record with that subject's own key, `get_for` reads it, and `shred(subject)` destroys the key so the records can never be read again while the log still verifies. The keys live in an encrypted keyring file beside the database, changed only under the database lock; back it up with the database.
- `OpenOptions::require_post_quantum(true)` refuses to open or write records whose author had no ML-DSA key (`VathiDbError::NotPostQuantum`), so every record in the database is post-quantum signed.
- `cargo run --release --example break_it` attacks a database seven ways (bit flips, an edited record with fixed checksums, an older copy, truncation, a swapped file) and shows each one is caught.
- `cargo run --release --example timing_check` checks with a Welch t-test that HMAC and AES-GCM tag checks take the same time wherever a wrong tag differs.
- Signed access log: `Store::audited(path)` logs reads and admin actions to a hash-chained file, each line signed with Ed25519 and ML-DSA-65 and its details encrypted. `verify_access_log` catches a changed, removed or reordered line.
- `cargo run --release --example pq_cost` compares writes with one record per commit, batches where every record is signed, and batches sharing one seal; results are in `docs/BENCHMARKS.md`.
- Wycheproof test vectors: 181 Ed25519 and 315 ML-DSA-65 edge cases (bad hints, norm violations, wrong lengths and contexts, keys from seeds) run in `tests/wycheproof.rs`.
- Split recovery key: `vathidb recovery-key <db> --split k/n` prints `n` shares instead of one key, and any `k` of them open the database with `vathidb recover`; fewer reveal nothing. `RecoveryKey::split` and `RecoveryKey::combine` do the same from the library, using Shamir secret sharing over GF(2^8).
- Trust policy: `VATHIDB_TRUST=<file>` names each witness with its key and the quorum, written ahead of time, so the CLI trusts nothing on first use and refuses a witness that answers with another key. `vathidb witness-key <anchor folder>` prints the line to copy. `TrustPolicy` does the same from the library.
- Records use far less memory: once checked, a record keeps only its hash, its place in the file and the fields reads need, and its signatures and ciphertext are read back from the file when needed. Open no longer holds every record in full: entries are slimmed as they are read and signatures are checked 4,096 records at a time. On 60,000 entries of 1 KiB, memory after open fell from 439 MB to 59 MB and the peak during open from 597 MB to 197 MB. `Storage` gains `read_at` and must be `Send + Sync`.
- Authenticated B+ tree: `BTree::root_hash` commits to every entry, and `BTree::prove` gives proofs of the entries in a key range that `Proof::verify` checks against the root alone. The same proof shows a key's value or proves it absent (`prove_key`, `verify_key`). `BTree::write_pages` writes a page file that `DiskTree` reads one node at a time, checking each node's hash, so a lookup or proof reads only the nodes it needs.
- Signature levels: `signing::Level::High` signs with ML-DSA-87 and SLH-DSA-SHA2-256s. `Store::upgrade_signer` moves a signer up from its next record, keeping its ID, and a signer's level can never go down. `OpenOptions::min_level` refuses writes by weaker signers, `Store::signer_level` and the audit report show each signer's level, and `Level::ml_dsa` and `Level::slh_dsa` give the algorithm identifiers.
- Readers on other threads: `Store::reader()` returns a `Reader` that can move to another thread and gives snapshots of the database as it was when made, while the store keeps writing. Records, keys and indexes are shared, not copied, so a reader costs one pointer per record; the document index is copied only on the first write after a reader takes it.
- Rollback witness: `vathidb witness <dir> [address]` keeps rollback anchors on another machine and refuses any that would move backwards (fewer records or signer keys, or a different record at the same count). `WitnessAnchor` uses it from the library, and the CLI uses it when `VATHIDB_WITNESS=host:port` is set. Opening and writing fail if it can't be reached.
- Anchors carry the Merkle root of the anchored records, under the HMAC. A rollback witness that holds a root accepts a newer anchor only with a Merkle consistency proof from it, which `WitnessAnchor` sends when asked, so a rewritten history with more records is refused. `Anchor::save_proven` lets other anchor keepers ask for the same proof.

- Optional compression: `OpenOptions::compress(true)` compresses new records with LZ4 before padding and encryption, marked by a signed `lz4+` prefix on the cipher label. Off by default, since compressed sizes can hint at contents.
- AES-256-GCM-SIV inner layer: new records and key slots are encrypted with AES-256-GCM-SIV inside XChaCha20-Poly1305 (`aes-256-gcm-siv+xchacha20-poly1305`), so even a repeated nonce reveals no more than that two plaintexts are equal. Data with the older label still opens.
- Format version 8: log entries are binary, with one encoding per value and hex fields stored as raw bytes, about half the size of JSON. `docs/FORMAT.md` specifies every byte so others can write a second reader, with test vectors in `tests/format_v8.rs`. Older files open as before and are rewritten as version 8 on their next write; a file mixing JSON and binary entries is refused. `store::entry_to_json` and `store::entry_from_json` convert entries for tools.
- A TLA+ model of writing and crash recovery (`spec/Commit.tla`). TLC checks every crash point for batches of up to two records: a crash never looks like a rollback, acknowledged records survive, batches are kept whole, and the anchor never runs ahead of the disk.
- Kani proofs of the padding rules, and a weekly job that runs them with mutation testing of the verification, seal, time, Merkle and witness code.
- Reproducible releases: `scripts/reproduce.sh` builds the CLI twice and fails unless the binaries match bit for bit. Tagged releases publish the binary with its SHA-256, a CycloneDX SBOM and signed build provenance.
- Signed times: every new record carries the time it was written inside its signed message, and times never go backwards. `Store::time_of`, `Store::between(start, end)` and `Store::as_of_time(t)` read by time; `store::check_times` checks the rule for other readers.
- Batch seals: inside `Store::batch`, records get only their Ed25519 signature, and each author adds one seal at the end with ML-DSA-65 (and SLH-DSA) over the hash of the batch's last record, which chains to every record in it. Post-quantum signing and verifying then cost once per author per batch, not once per record, and files are smaller. `OpenOptions::strict_signing(true)` keeps full signatures on every record.
- Witness cosignatures and quorums: a witness signs each rooted anchor it accepts with its own Ed25519 and ML-DSA-65 key (kept in `witness.key`), and answers `KEY` with the public half. `WitnessAnchor::pinned` refuses a save without a valid cosignature from that key, and `QuorumAnchor` uses several witnesses, needing more than half to answer. The CLI takes a comma-separated `VATHIDB_WITNESS` list, pins each witness's key on first use, and reads the quorum from `VATHIDB_WITNESS_QUORUM` (a majority by default).
- `vathidb verify --full` opens without trusting the checkpoint, rebuilds the document index from every record and compares it, and the Merkle peaks, with the checkpoint, failing if they differ. `Store::check_checkpoint` does the comparison. Plain `vathidb verify` now re-checks every record, not only those after the checkpoint.
- Joins: `JOIN` and `LEFT JOIN` on one equal field, such as `SELECT p.name, o.total FROM people p JOIN orders o ON o.person = p._key`, and `Query::join` with `Join::inner` and `Join::left`. Each document sits in the row under its collection name or alias, with its key at `_key`; numbers meet by value and `null` meets nothing.
- `GROUP BY` and aggregates: `COUNT(*)`, `COUNT`, `SUM`, `AVG`, `MIN` and `MAX` over a field, with `AS` for the output name, in SQL and as `Query::group_by` and `Query::aggregate`. Aggregates without `GROUP BY` sum up all matching documents in one row.
- A small SQL subset: `Store::sql` and `Snapshot::sql` run `SELECT * | fields FROM collection [WHERE ...] [ORDER BY ...] [LIMIT n] [OFFSET n]`, with `= != <> < <= > >=`, `LIKE 'prefix%'`, `AND`, `OR`, `NOT` and parentheses. `Query::sql` parses it into the same query the builder makes; bad SQL fails with `InvalidQuery`. The CLI has `vathidb sql`.
- CLI: `vathidb find <collection>` with conditions such as `age>=30` or `name^=Pooja`, `--sort [-]field`, `--select a,b` and `--limit N`, and `vathidb search <collection> <field> <words>` for ranked full-text search. Each prints one line per document: the key, a tab and the JSON.
- Full-text search: `Store::create_text_index(collection, path)` indexes the words of a text field, and `Store::search` returns the documents holding any word of a query, ranked with BM25. Words split at spaces and punctuation and match without case, in any script. A search on a field with no text index fails with `NoTextIndex`.
- Field indexes: `Store::create_index(collection, path)` indexes a JSON field, so a query comparing it (equal, ranges or string prefix) reads only the matching documents instead of the whole collection. Indexes are kept in memory and follow every insert, update, delete and batch; they are created again after each open. A query on an earlier view still reads the whole collection.
- Queries over JSON documents: `Store::find` and `Snapshot::find` take a `Query` on one collection with field filters (equal, not equal, ranges, string prefix, exists, combined with all, any and not), nested field paths, sorting on several fields, chosen fields, skip and limit. Documents that are not JSON are skipped.
- Point-in-time reads: `Store::as_of(len)` gives a read-only view of the database as it stood when it held `len` records, and `Store::snapshot()` a view of it now. A view reads records, documents, keys, collections and history as they were, including documents later changed or deleted and records from before a key rotation.

- docs/BENCHMARKS.md: baseline numbers for cryptography and storage, with the machine, compiler and workload. `vathidb-bench` now measures open both with a checkpoint and with full verification; since checkpoints, its "open (full verify)" row had been using the checkpoint.
- Merkle roots and proofs: every commit stores the Merkle root over all records, covered by its tag, in the RFC 9162 layout. `Store::prove_record(id)` gives an inclusion proof and `Store::prove_append_only(n)` a consistency proof, both O(log n) hashes and checked with `vathidb::merkle` without the password. The keyless audit refuses a file whose last commit stores a different root. Older commits have no root and get one from the next write; files written by this version do not open with earlier versions.
- Signer retirement: `Store::retire_signer(public_key)` refuses every record that signer signs from then on, on open and in the keyless audit, while its earlier records still verify. Writing as a retired signer fails with `RetiredSigner`. The current owner identity can't be retired (`OwnerCannotRetire`); after `rotate_keys`, the previous owner can.
- Key rotation: `Store::rotate_keys(password)` gives every record written from then on a new random root secret, and the owner a new signing identity, which is trusted at once. The previous root is kept encrypted under the new keys, so older records stay readable, while the old root reads nothing newer. A recovery key is replaced and the new one returned. Files from format versions 1 to 4 now start a new epoch on their first write, so records written after the upgrade no longer use a key derived from the original password.
- Batches: `Store::batch(|b| { b.put(..)?; b.insert(..)?; Ok(()) })` saves every record written inside it with one commit, one disk sync and one anchor update. A crash keeps all of the batch or none of it, and an error inside it leaves the store and the file unchanged. 500 document inserts went from about 680 to 860 per second on a cloud VM; signing each record is the remaining cost.
- Checkpoints: open skips re-verifying and re-decrypting the records a checkpoint covers, and checks only those written after it. A checkpoint is written to `<db>.vathidb-ckpt` every 1000 records, or by `Store::checkpoint`. It is encrypted with a key derived from the database keys and fits only the exact log bytes it was made from; a missing, damaged or outdated one just means a full open. `Store::options().full_verify(true)` ignores it. Opening 3000 documents went from about 0.92 s to 0.11 s in a release build.
- Benchmark binary `vathidb-bench`, with no new dependencies: one versus two encryption layers at 100 B, 1 KiB and 16 KiB, per-record key derivation, Ed25519, ML-DSA-65 and SLH-DSA signing and verifying, Argon2id, puts with fsync, gets, document inserts, key scans and open with full verification. Each run prints hardware, OS, compiler and build mode, CSV rows with p50, p95 and p99 latency, file size per entry and peak memory. `Key::from_bytes` builds a key from raw bytes for benchmarks.
- Worker lifecycle: a worker that panics now reports it and stops, instead of its thread ending silently. Tests cover a failed pass that keeps running, a panic, and a prompt stop during a long interval.
- Tamper drill worker: flips random bits in an in-memory copy of the database, fixing each frame checksum as an attacker without keys would, and requires the keyless audit to reject the copy or read exactly the same history. Never writes to the file. CLI: `tamper-drill <file> [--rounds N]`.
- Signer watcher worker: tracks every trusted signer's keys and record count between checks, without the password. Reports a signer not on an optional allow-list, a signer that disappeared, a replaced ML-DSA or SLH-DSA key, and a signer whose record count went down; otherwise notes new signers and new records per signer. Keyless checks now return each signer's key, key fingerprints and record count. CLI: `signer-check <file> [--allow <keys file>]`.
- Key keeper worker: reports a database with no recovery key, a password slot with Argon2id settings below a minimum (the defaults unless changed), and a key file that is missing, invalid, readable by other users or kept in the same folder as the database. It notes when the key slots change between checks. Keyless checks now also return the key slots, whose secrets stay encrypted. CLI: `[--key-file <path>] key-check <file> [--min-memory-kib N]`.
- Seeded crash simulation: database file I/O goes through a `Storage` trait (`OpenOptions::storage`), and a test-only simulated disk keeps synced bytes plus a random, possibly torn prefix of unsynced writes, fails syncs, flips bits and loses renames whose directory was not synced. 500 random workloads per test run crash at a random step and must reopen to the last acknowledged commit, a commit still in flight, or an explicit error. `VATHIDB_SIM_SEED=<n>` reruns one seed.
- Health monitor worker: reports a database file that other users can read, a leftover temp file from an interrupted write, a file over a size limit, and a missing or out-of-date backup. Otherwise it reports the size and growth since the last check. It reads only file metadata and needs no password. CLI: `health <file> [--max-bytes N] [--backups <dir>]`.
- Backup clerk and restore tester workers. The clerk copies the encrypted database into a folder only after it verifies and only when it changed, writes each copy privately and atomically, and keeps the newest few (7 by default). The tester re-checks the newest backup's chain and signatures and reports a missing, damaged or rolled-back backup. Neither needs the password. CLI: `backup <file> <dir> [--keep N]` and `restore-test <dir>`.
- Background workers: a runner that runs jobs on their own thread on an interval, with reports and a clean stop. The first worker, the verifier, re-checks the hash chain and every signature without the password, and reports a rollback, a rewritten record, or a newly added signer. CLI: `watch <file> [--once | seconds]`.

- Optional SLH-DSA (FIPS 205) signatures (format version 7): a signer can turn on a third, hash-based signature whose security rests only on SHA-256, so its records stay unforgeable unless elliptic curves, lattices and SHA-256 are all broken. New `enable_slh` and `add_slh_key`, and the CLI command `enable-slh`. Version 6 files still open.
- Every database is bound to the name `vathidb` throughout the file format: file magic, key derivation labels, signature contexts, header and anchor tags and the document marker.

- Two layers of encryption (format version 6): records and key slots are encrypted with AES-256-GCM inside XChaCha20-Poly1305, each with its own key, so the data stays secret unless both ciphers are broken. Version 5 files still open; new records get two layers, and the slot used to unlock is rewrapped on the next write.

- Key files: a database can require a key file (256 random bits, saved readable by its owner only) together with the password. The password-only slot is removed, so a stolen copy can't be opened by guessing the password. New CLI commands `use-key-file` and `drop-key-file` and a `--key-file` option; a recovery key still opens the database if the key file is lost.

- Documents in named collections: `insert`, `update`, `delete`, `get_doc`, `keys`, `collections` and `history`, each change stored as an encrypted, signed record, indexed by a B+ tree per collection. Matching CLI commands.
- `scripts/check.sh` runs every CI check locally; `scripts/install-hooks.sh` installs it as a git pre-push hook
- Project docs: vision, cryptography, architecture, threat model
- Security policy, contributing guide, code of conduct
- Issue and pull request templates, CODEOWNERS, CI, Dependabot
- Dual license: MIT OR Apache-2.0
- Core prototype: AES-256-GCM encryption, Argon2id key derivation, Ed25519 signatures, SHA-256 hash chain, append-only store, CLI
- Prettier formatting for Markdown, YAML and JSON, `.editorconfig`, `rustfmt.toml`, and a CI format check
- GitHub Actions workflows: `Backend` (Rust checks and tests), `Format` (Prettier), `Fuzz`, `Verify` (the independent Python verifier), a daily `Audit` of dependencies, and `Release`

### Changed

- Subject keys: a new subject no longer decrypts the keyring file again under the write lock, and the first `get_for` after a reopen no longer decrypts every record back to the newest keyring mark, because checkpoints now record it. Older checkpoints still open.
- Writes no longer slow down as the store grows from automatic checkpoints: the gap between them is a sixteenth of the records (at least 1,000), so each checkpoint's full-state cost is spread over writes in proportion to the store.
- New databases start at the high signature level: the owner's post-quantum keys are ML-DSA-87 and, once turned on, SLH-DSA-SHA2-256s (NIST category 5). Existing databases keep their level and open as before. `OpenOptions::level` picks another level for a new database.
- Fewer dependencies: 134 crates in the build graph down to 113. Randomness comes from `getrandom` directly instead of `rand`, `zxcvbn` is built without its builder feature, and the RustCrypto crates are on one generation (`aes-gcm` 0.11, `aes-gcm-siv` 0.12, `chacha20poly1305` 0.11, `argon2` 0.6, `sha2` 0.11). `docs/DEPENDENCIES.md` lists every dependency and why it is there.
- Post-quantum signatures are now required by default for every database whose first record was post-quantum signed, which is every database made since hybrid signing; older databases still open as before. `OpenOptions::require_post_quantum` overrides this either way, and `Store::requires_post_quantum` reports it.
- ML-DSA and SLH-DSA signatures are now hedged (fresh randomness per signature, the FIPS 204 default) instead of deterministic, so a fault while signing can't leak the key, and each one is verified before it is used. Existing signatures still verify.

- HMAC-SHA256 (RFC 2104) and HKDF-SHA256 (RFC 5869) are now built in on top of `sha2`, checked against the RFC 4231 and RFC 5869 test vectors, with intermediate key material wiped and tags compared in constant time. The `hmac` and `hkdf` dependencies are removed. Keys and tags are unchanged, so existing databases open as before.
- `sha2` 0.11.2, which was yanked, is replaced by 0.11.3.
- `VathiDbError` now implements `Display`, `Error` and its conversions by hand, so the `thiserror` dependency is removed. Error messages are unchanged.
- Log frames are checked with our own CRC-32 (IEEE 802.3) in `vathidb::encoding::crc32`, built from a table computed at compile time, instead of the `crc32fast` crate. The checksum is unchanged, so existing databases open as before.

- Renamed to VathiDB: the crate and binary are now `vathidb`, the error type is `VathiDbError`, and the state folder variable is `VATHIDB_STATE_DIR`. File format identifiers are unchanged, so existing databases open as before, and existing rollback anchors are still found.

- In-memory B+ tree (`vathidb::btree`) from byte keys to record IDs: insert, remove, get and range scans, with splits, sibling borrowing and merges, linked leaves, and an invariant checker. Checked against the standard library's ordered map by property tests and the new `btree_ops` fuzz target.
- Order-preserving index keys (`vathidb::index`): byte order equals value order for null, bool, numbers, text and bytes, ascending or descending, single or compound. Integers and floats compare exactly by value. Checked by property tests and a new `key_order` fuzz target.

- **Storage engine: append-only log (format version 3).** Each change appends its entries plus a commit and calls `fsync`, instead of rewriting the whole file. Saving is about 2x faster and no longer slows down as the database grows.
- Crash safety: a torn write at the end of the log is ignored, uncommitted entries are dropped, and damage earlier in the file is reported as `Corrupt`.
- Version 1 and 2 JSON files still open and are converted to the log on the next write (tested with real v1 and v2 files).

- Fuzzing: four `cargo-fuzz` targets (file parsing, record parsing, signature checks, hex decoding) and a weekly Fuzz workflow. About 31.7 million inputs run locally with no crashes.
- Property tests with `proptest`: any data round-trips, and any single-byte change to a file is rejected or harmless.
- Benchmarks with `criterion` for open, put, get and verify (`cargo bench`).

- Argon2id settings are configurable per database (`Store::options().kdf(...)`), stored in the file and covered by the header tag. Settings below the OWASP minimum are refused; abusive settings in a file are rejected before any work.
- File format version 2 adds a `kdf` field. Version 1 files still open and are upgraded on the next write.

- **Breaking:** file format version 1 (`version`, `trusted_signers`, `tag`). Files from the prototype no longer open.
- A wrong password now fails at `Store::open` with `Authentication` instead of at the first `get`.
- The CLI signs as the password holder's identity instead of a new random key per run.
- **Breaking:** CLI usage is now `vathidb <put|get|verify> <file> [text|id]`; the password is no longer an argument.
- **Breaking:** `Store::get` returns `Zeroizing<Vec<u8>>`, which derefs to `Vec<u8>` and wipes itself on drop.
- Code split into small modules (`crypto/`, `store/`), no file over 300 lines.
- Lints enforced: `forbid(unsafe_code)` and `missing_docs`. Secret key fields are crate-private and `Identity::to_bytes` (which exposed the secret seed) is removed.
- CLI: invalid or missing record ids and unknown commands now fail with exit code 2 instead of silently reading record 0 or exiting successfully.

### Fixed

- Two key rotations under a council with no record between them each need their own `rotate` approval; before, the second one went through on the first one's.
- The keyless audit checks every key slot's password settings, as open and the Python verifier do.
- A `key_raise` must be followed by the same signer's raised key, in open, the keyless audit and the Python verifier.
- The Python verifier refuses a seal placed before the records it covers, and the keyless audit refuses a record whose signer is only trusted in a later commit, as the other readers do.
- A failing checkpoint is tried less often as the store grows, not every 1,000 records.
- The access log's `.checked` file is sealed again after every line, and a log cut back below it is refused as tampered.
- FORMAT.md states which entries keep their order inside a commit; THREAT_MODEL.md states how much memory one large record needs.
- Memory: recovery keys, key files and member keys keep their bytes on the heap, so a move leaves no copy; their text forms, share lists and a key program's answer are built in buffers sized once and wiped; the CLI reads piped secrets without std's stdin buffer. THREAT_MODEL states that queries and indexes keep document contents unwiped.

- `get_for` on a record written for another subject returns `Shredded` (no key for that subject), not a tampering error; `as_of` and `prove_append_only` past the end say how many records the database holds instead of `NotFound`; `Store::open` says a new database reaches the disk with its first write; THREAT_MODEL states that the keyless audit can't see SLH-DSA removed from a batched database, which a full open refuses.

- Platform: workers, audits and backups read a database or side file only if it is a regular file, so a pipe in its place is reported instead of hanging; databases whose names are not UTF-8 get distinct backup names; a rewrite keeps a read-only database read-only; a link to a missing file is refused instead of replaced; a side file made for the first time (renewals, subjects) takes its database's owner.

- A last frame that fails its checksum and ends in zero bytes is a write a crash cut short, wherever the zeros start, so losing a last page of fewer than 8 bytes no longer locks the database (the Python verifier agrees).
- `put --text=<text>` stores text that starts with `--file=` as written.
- Release: the workflow refuses a tag that does not match the crate version; each release names its compiler in `RUSTC_VERSION`; the licence script runs on every change, and Backend runs when any script or `.gitignore` changes; `Cargo.toml` names the repository, so README links work on the registry page.

- CLI: `--help` and `--version` say why they failed to print, and `watch` reports a failed write instead of ending as a success; a file name that starts with `-` (such as `verify --help`) is a usage error; `VATHIDB_WITNESS_QUORUM` without `VATHIDB_WITNESS`, or an empty `VATHIDB_WITNESS`, is refused; terminal output also escapes direction marks, line separators and invisible format characters.
- A B-tree proof deeper than any real tree is refused before it is hashed, and a proof over a crafted page file with shared nodes stops after as many node reads as the file can hold.
- An audited session whose store is behind another program's key rotation gets `Conflict`, not a tampered-log error.

- Adding a member who is already a member changes nothing (`add-member` says so); `restore-test` and `watch` check the renewals beside a file without the password; `key-check` refuses `--member-key`; a witness quorum error counts refusals apart from silence, and the rollback advice says to remove the anchor on each witness first.

- Docs name the signature level: ML-DSA-87 and SLH-DSA-SHA2-256s for a new database's owner, with their sizes and times (`vathidb-bench` measures both levels); the seal size ratio, the README witness example, the README's first line and the ml-kem dependency note now match.
- The Verify workflow also runs when a mutation-tested file changes; the one-line comment rule now also covers `#` comments in workflows, scripts, TOML and Python, and `examples/` and `tools/`; library code may not call `unwrap()`.

- A signer moves to a stronger ML-DSA key only with its proof that it holds both keys, signed by each (`key_raise` entry, kind 12), checked by open, the keyless audit and the Python verifier. `upgrade_signer` writes the proof; for a signer whose secret the owner doesn't hold, the signer makes it with `KeyRaise::by` and the owner registers it with `Store::trust_raised`. `trust` no longer raises a key from public keys alone, which let a password holder give a signer a key of his own, and left a signer with an SLH-DSA key unable to write.

- A crash that lost a last page holding only 1 to 7 bytes of a write no longer leaves a database that won't open: zeros from the last 512-byte boundary to the end count as the crash's unwritten page, in the library and the Python verifier.

- `QueryProof::verify` takes the record count and Merkle root the verifier trusts and refuses a proof made at another state, so an old completeness proof can't hide a newer match.

- A group member's rewrite of a database another user owns (such as a password change) is refused with a message naming the owner, instead of handing the file to the member and the member's own group; group access is kept only where the group is.

- A witness gives each connection one time limit for all its reads, so a client sending a byte now and then can't hold a thread open.
- A witness key file that was emptied is reported, not replaced; witnesses started together on an unfinished key file all keep the one key on disk; the folder is synced after a new key is linked in.
- A pinned witness used in the clear (`WitnessAnchor::plain`) confirms each save with a load under a fresh nonce, so a replayed answer can't hide a change.

- A batch that writes nothing, fails or panics on a file from before key slots no longer switches to owner keys that are never saved, which broke the access log, renewals and the public log for that file.

- A witness operator can enrol a database's owner (`vathidb anchor-owner` prints the line, `vathidb witness-enrol` records it, `witness::enrol` in the library): the witness then takes that database's anchors only from that owner or its successors after key rotations, and drops an anchor a stranger saved first. `vathidb witness --enrolled-only` (`Book::enrolled_only`) refuses databases that are not enrolled.
- `vathidb repair` on a missing file says there is no database there and leaves no lock file behind.
- A full rewrite clears the record of an earlier failed append's cut, so a copy put back afterwards is refused, not written over.

- SQL: `ORDER BY` an aggregate works with a short table name; output names that clash, also as a part of another (`a` and `a.b`), are refused in every query, not only SQL; in a join a field without its table name is refused instead of matching nothing; a grouped `SELECT` accepts either spelling of the table name; `_key` works without a short name; `SUM` of no numbers is null, like `AVG`, `MIN` and `MAX`.
- `repair` through a link repairs the real file and keeps the link, and never overwrites an earlier repair's damaged copy (`.damaged.1` and on). `Anchor` is `Send + Sync`, so a `Store` can sit behind an `RwLock`. README and the threat model say which signers use ML-DSA-87, and `WeakSigner` points to `Identity::at_level`.
- The backup clerk, verifier and restore tester refuse a copy whose signer keys changed without a level upgrade, or that lost rotations, retirements or grants; a clerk that waited for another reads the database again, never calls an older copy unchanged, backs up renewals made since the last write, and reads only a regular file. A backup kept for its older key slots is named in each report.
- The CLI: `recovery-key` with `--key-file` or `--key-command` fails when the new key could not be printed; `recover --key-command` asks the program twice; `member-key` refuses key options.

- Rollback anchors now count signer retirements and grants (anchor tag v4, also in the owner's signature and the witness's only-grows check), so an older copy that undoes either gives `SettingsRolledBack`. An anchor signed by a later owner this file's owner handed over to gives the new `AnchorFromNewerKeys`, which `accept_older_copy` accepts, instead of `AnchorTampered`.
- The CLI checks a database against this machine's anchor when a witness is behind it or holds an anchor the database's keys don't vouch for, and never moves this machine's anchor back. A witness refuses anchors with no owner signature.

- A store opened with a member key can no longer change the password or key file, replace the recovery key, add or remove members, or rotate the keys (`NotPermitted`); only the CLI refused this before.
- A refused `put_for` writes no subject key and no keyring mark; `upgrade_signer` and `add_slh_key` refuse a retired signer; the keyless audit counts grants, and the backup clerk refuses a copy that lost one; audited sessions log `trust`, `upgrade_signer`, `add_slh_key`, `add_member`, `remove_members`, `use_key_file` and `stop_using_key_file`.

- After a key rotation, an audited session seals in a `<log>.epoch` file that the access log reached the newest key epoch, so a log rebuilt later with the old keys is refused. A store opened before another program rotated the keys gets `Conflict`, not `AccessLogTampered`, and a last line whose first page a crash left as zeros is dropped as a cut write.

- When a write's sync fails, the file is rewritten whole at once under the lock, instead of at the next write, so another program's open, `publish`, `renew` or a checkpoint never builds on records a power loss then takes; `publish` and `renew` refuse while such a rewrite has not succeeded.
- A key rotation or a new recovery key whose folder sync, anchor save or keyring reseal fails after the file is in place returns the new recovery key inside the error (`VathiDbError::NewKeyNotFinished`, read with `recovery_key()`), and `vathidb recovery-key` prints it, so the database is never left without a working recovery key. `RecoveryKey` prints as `RecoveryKey(..)` in debug output.

- `Verifier`, `SignerWatch` (and its memory file) and the backup clerk report a signer retirement that disappears or moves, so a stolen key that was retired can't sign again unnoticed by editing the file; the verifier also reports key rotations that disappear. The audit's `Signer` gains `retired_until`.
- The key keeper compares whole key slots, settings included, and still reads its older memory files.

- The Python verifier checks every rule the keyless audit checks: one commit and one committed key slot at least, a single `init`, the Argon2id limits, well-formed slots, key lengths and strength order, epochs, grant names, and SLH-DSA signatures on records and seals as for ML-DSA. It applies a commit's keys before its records, as open does, and reads an empty format name as a name.
- The keyless audit and the Python verifier refuse a signer key that starts after the records its commit holds, so taking SLH-DSA protection off a batched database is caught.

- In a format 3 to 7 file, a frame whose length runs past the end while a commit follows it is refused as damage (`Corrupt`), so a flipped bit no longer drops every later record and the next write no longer makes the loss permanent; `repair` keeps a copy of such a file.
- No change can write more than 8 key slots: adding a recovery key to a full set is refused, as adding a member was, instead of writing a file that never opens.
- After `rotate_keys` in an audited session, the session logs `key_epoch` and signs and seals every later line with the new keys; `Audited::rotate_keys_with_key_file` added.
- The subject keyring is sealed under the newest keys, and sealed again at each rotation, so an old password learns nothing of subjects added later; keyrings sealed under older keys still open.
- A change that is saved but whose anchor could not be updated returns the new `SavedNotAnchored` error, which says the change is in force, instead of a plain error after a password or key file change took effect.
- A losing program in a race to add a subject changes nothing; a change without new records, such as a password change, still writes its checkpoint at once.
- After a key rotation, `publish` writes a handover signed by the new owner key naming the old key and the record count where it took over. `check-log` accepts an older key only up to that count (or up to `<key>@<count>`), and refuses several keys with no rotation point, so an old password can no longer sign a history that passes.
- `publish` refuses to extend a public log that `check-log` refuses, and a checkpoint file named after a huge number is refused instead of overwriting entry 0.
- `renew` from a store that is behind the file returns `Conflict` instead of setting another program's newer renewal aside.
- After a write that rewrites the file, such as the first after a failed sync, the new checkpoint is made only once that write's document change is indexed, so a reopened store no longer loses an inserted document or brings back a deleted one.
- Keyring marks count only when the owner signed them, and `put` refuses data that starts like one, so a stored value can no longer lock subjects out or let an older keyring back.
- A keyring change and its mark are written under one lock. A store that is behind gets `Conflict` before anything changes, and a mark that a failed call left out is written by the next keyring change, so a shred is never left unmarked.
- A lost keyring file is reported as `KeyringMissing` by every keyring call once the log has a mark, instead of being replaced by a new, empty keyring.
- An open store never accepts a keyring older than one it has already read.

- The backup clerk saves the subject keyring beside each backup as `<backup>.subjects`, so records written with `put_for` can be read from a restored backup.
- `check-log` on a folder that does not exist says so, instead of reporting an empty log.
- `publish` refuses an empty folder name instead of writing the log into the current folder.
- Health no longer calls the newest backup stale when the database was rewritten with the same bytes, such as after it was put back from that backup.
- A committed format 8 file is now checked to keep opening, verifying and accepting writes.
- Rewriting a database keeps its owner, group and group access, so a command run as another user (such as root) no longer takes it away from its owner; access for others is never added.
- Subject reads keep the decrypted keyring in memory and read it again only when its file or the log changes, instead of decrypting the whole keyring for every call.

- `checkpoint()` refuses with `Conflict` when the file was changed by another program or put back from a backup, instead of saving an index of the wrong file.
- Witnesses started together on a new folder keep one key: the first key file linked in place wins.
- A crafted B+ tree page file can no longer crash or hang the reader: trees deeper than 64 levels, inner nodes without keys, children out of order and shared nodes are refused.
- The crate has a description, keywords and categories, and its package holds only the source, README, changelog and licences.
- Releases carry vathidb's licences and the licence texts of every crate in the binary.
- The API front page has a tested example; building blocks for tests and tools are hidden from the documentation.

- A `Store` can move to another thread or sit behind a `Mutex`: `Anchor` now requires `Send`.
- Open, the keyless audit and the Python verifier refuse a record with a signed time whose signer has no ML-DSA key, so a file with its post-quantum signers and seals taken out no longer passes.
- Open refuses a format 3 or 4 file that names the new format, as the audit does.
- Adding a subject to the keyring no longer leaves the earlier keys in freed memory.
- Record ids too large for the machine are not found, instead of wrapping round to another record on 32-bit systems.
- Docs: `use_key_file` and `stop_using_key_file` set the password given; `Identity::generate` can't be saved; a completeness proof shows the index values next to its range.

- After a checkpoint fails to save, the next try waits a full gap instead of rereading the whole file at every write.
- A query of the current state reads the live document keys, not every key the collection ever held, and filters documents as it reads them instead of holding all of them first.
- A completeness proof hashes the field index once, not twice.
- The keyless audit counts each signer's records in one pass.
- A retried `put_for` or `shred` makes the keyring's folder durable even when the keyring already looks changed.
- CI: the TLA+ model uses a final release of its tools whose file does not change; the Kani job installs fixed versions in its own steps; the Verify workflow runs when the padding code changes; Backend runs when the docs, examples, verifier, fuzz targets, licence rules or workflows change.

- A quorum of anchors with equal record counts trusts the one that saw the most keys, so a copy from before a key change can't hide behind a witness that missed it.
- A witness name with several addresses is tried at each until one answers, within one time limit.
- The CLI backs a witness with this machine's anchor folder: a witness new to a database doesn't hide a rollback the local anchor would catch, and the local anchor keeps up.
- A witness key pin is written whole and linked into place, so commands started together agree on it and the first pin wins.
- `Arc<A>` is an `Anchor` for any anchor `A`, so the caller keeps a handle, such as to a witness's `last_cosignature`.
- A write refused in a batch, such as by a signer's older, weaker key, no longer makes the batch's seal fail.
- `Store::access_log_signers` gives the signers `verify_access_log_epochs` needs after a key rotation or a level upgrade.
- `Store::rotate_keys_with_key_file` rotates the keys of a database that needs its key file, and the `KeyFileInUse` message says so.
- `vathidb checkpoint` prints only the signed note on stdout and the verifier key on stderr.

- Access log details are padded before they are encrypted, so a line doesn't show the length of what was read; older lines still read.
- A database in a folder this user can't write can be read: the database file's own lock keeps writers apart. Lock errors name the lock file, and a lock path that is a pipe or device is refused instead of hanging.
- Key file and recovery key bytes are filled and decoded in place, so no plain copy is left behind.
- Closing a store unlocks its key memory before freeing it.
- An empty or relative `XDG_STATE_HOME` is ignored, and a relative `VATHIDB_STATE_DIR` is refused, so anchors never follow the current folder.
- `publish` and `renew` before the first record is saved are refused, instead of tying side files to keys that are never saved.
- `put`, `insert` and `update` take their text from a file with `--file=<path>`, keeping it out of the process list.
- The threat model states that the password strength check leaves copies in the strength library's memory.

- Documents match the code: the format page gives the signed text of records kept from older versions and how each commit tag part is hashed; the cryptography page lists every label and the access log's signature level; the threat model names format version 8 and the checkpoint, subject keyring, renewals and access log files; benchmark sizes, memory and checkpoint spacing are current; SECURITY.md points to sections that exist; CONTRIBUTING lists every fuzz target and when fuzzing runs.
- `Store::owner_identity` says the identity comes from the database's own root secret, not the password.
- The benchmark and the `pq_cost` example remove their lock and checkpoint files.
- `scripts/install-hooks.sh` works in a git worktree and with `core.hooksPath`; `scripts/check.sh` checks the minimum Rust version when that toolchain is installed.
- The feature request form is valid again.

- `vathidb --help` and `--version` print to stdout and succeed.
- A missing argument message says how many are missing, not the total.
- A secret line read from stdin is limited to 4096 bytes, not counting its line ending, so endless input is refused instead of crashing; a byte order mark in front of it is kept as part of the secret, with a note. A new password with letters outside ASCII gets a note that another form of the same letter won't match.
- `signer-check --list` prints every signer's full key in the form `--allow` takes, and findings name signers by their full key.
- The verifier names a signer that disappeared instead of blaming record 0 and an anchor.
- Commands that need an existing database never create one, even if the file goes away while the password is typed (`OpenOptions::existing_only`).
- A key file given for a database that doesn't use one says so, instead of a wrong password.
- File errors name the file: a missing folder for a new database (before the password is asked), the key file for `use-key-file`, and the folders for `backup` and `restore-test`.

- A store behind the file gets `Conflict` when it publishes or reads renewals, instead of being told the log holds another history or a renewal is invalid.
- `publish` refuses to add to a public log whose last checkpoint is not signed by this database's owner of any key epoch.
- Renewals out of order are refused; `renew` and `verify` say how many records were renewed, not a record id.
- `verify --full` tells a checkpoint that can't be decrypted from one that fits an older log (`CheckpointCheck::Unreadable`).
- The keyless check compares every commit's Merkle root, not only the last one's, and parses grants as open does.
- An access log line with its signature in capital letters is not accepted.
- A completeness proof for a filter on another field than the one named is refused; the documentation says that filters on whole numbers from 2^53 up may return near neighbours.
- A SQL query that gives its only table a short name still uses that table's field index.

- Health reports a leftover temp file only when no program holds the database's lock, and checks the folder that really holds the file behind a link.
- The backup clerk saves again when its last backup was emptied or changed, and after a cut-off write it moves the backup's time to the database's, so health stops calling it stale.
- Pipes, links and other files that are not regular files are no longer taken for backups; read errors name the file.
- The restore tester tests the newest backup of each database in the folder, not only the newest of all.
- Checkpoints are written under the database's lock, so several programs can write them at once.
- After a failed write that cut off a torn tail, the next write in the same session works instead of reporting `Conflict`.

- A subject keyring put back from before a shred or a new subject is refused (`KeyringOutdated`): each keyring change writes an owner-signed record with the keyring's generation and hash.
- A record written before a shred reads as `Shredded`, not as damaged, after the subject gets a new key.
- Trusting a retired signer again is refused instead of reporting success; an SLH-DSA key at another level than the signer's ML-DSA key is refused.
- `signer-check` lets a retired signer leave the allow-list and reports retirements.
- The key keeper checks the password settings of files from before key slots, and reports changed key slots even beside other problems.
- The tamper drill counts changes to signer keys and key slots separately, as caught only by a full open.
- The keyless check refuses a file with key slots that has none left, so such a backup is never approved.
- A key file save that fails removes the half-written file, so a retry works.
- The backup clerk reports a clock before 1970 instead of looping.

- The CLI gives a usage error for an argument that is not valid text, and for wrong arguments to `checkpoint`, `renew`, `check-log`, `repair`, `witness-key`, `witness-vkey` and `member-key`, instead of a panic or "unknown command".
- The CLI no longer panics when nobody reads its error output; when its result can't be printed, it says why and that any change is saved.
- A query, search or history with nothing to show prints nothing, not an empty line.
- `check-log`, `witness-vkey` and `repair` refuse `--key-file`, which they never used.
- A witness listed twice, or one witness under two addresses, is refused; `VATHIDB_WITNESS_QUORUM` is checked with one witness too; a witness or trust setting that is not valid text is an error, not ignored.
- Recovery shares and key program answers are accepted in capital letters.

- The Python verifier checks the version, that the file's name matches its first bytes, that records name this database and file name, that only signed records carry the extra fields, one `init`, no empty commit and the full time rule; `docs/FORMAT.md` states the same rules.
- After another program rewrites the file, an open store or reader finds its records with one scan of the file, not one per record.
- Proofs, and so every write with a rollback witness, reuse the hashes of complete Merkle subtrees instead of hashing every record again.
- A failed batch puts back only the collections it changed, instead of every batch copying the whole document index.
- `signer-check` and `key-check` remember what they saw in the state folder and report what changed since the last run.
- The threat model and cryptography notes say that grant collection names, signer keys and key slot settings are readable in the file.
- Turning on SLH-DSA or a higher level as the first change to an old file reaches the new owner; a test now covers it.

- A witness keeps an anchor only if it is exactly the text a store writes, at most 4 KiB, so nobody can store a changed copy of the owner's anchor that the owner then can't read.
- With several witnesses, an anchor whose tag or owner signature does not check out counts as no answer, so one damaged or dishonest witness no longer locks the owner out.
- Witnesses are asked at once under one time limit for the whole exchange, so a slow or silent witness no longer holds up every open and write.
- After a key rotation the anchor moves to the new keys, with the old owner key handing it over, so a witness refuses saves made with the old password.
- After a key rotation the access log is signed and sealed with the new keys, from a `key_epoch` line on, so an old password can neither read nor add to it.
- Opening an unchanged database no longer saves its anchor, so reading a copy while the database is written can't move the anchor back.
- A database made in format 5 or 6 with a key file opens again.
- Lock files and access logs are created owner-only, so another local user can't hold the lock or read the log.
- A new database is saved before its first audited session, so a second program creating it at the same time no longer leaves an access log that never verifies.

- A record's cipher label must be one vathidb writes, so no other field can hide in it; open, the keyless audit and the Python verifier all refuse any other label, and `docs/FORMAT.md` lists them.
- A version 1 or 2 file with a field its records can't carry is refused at first open, instead of being upgraded into a file that no longer opens.
- A renewal must be signed with the owner's own SLH-DSA key, derived from the owner's seed.
- `renew` sets renewal lines that don't check out aside in `<db>.renewals.rejected`, so a restore beside a newer renewals file, or a file left by an earlier database at the same path, no longer stops renewals for good.
- A subject keyring left by an earlier database at the same path is set aside in `<db>.subjects.rejected` before the first record, instead of failing every `put_for`.
- The backup clerk and `health --backups` report a folder holding backups of another database with the same file name.
- Search ends words at the Devanagari full stop, Arabic and Hebrew punctuation and full-width punctuation; the README says text without spaces between words is not split yet.
- SECURITY.md, CONTRIBUTING.md and the pull request template say what review really happens, and which libraries have had no audit.

- B+ tree page files are written to a temp file, synced and renamed, so a failed write keeps the old file; a new footer holds the file's length and an end marker, so a file cut short never opens as a smaller tree. Older page files still open. A node over the size a reader accepts is refused when written (`VathiDbError::TooLarge`).
- The witness server no longer exits when it runs out of file handles or threads; it waits and goes on, and answers at most 256 connections at once.
- A public log with a missing checkpoint is refused by `check-log` and `publish`, instead of being read as a shorter log.
- A record over 4 GiB is refused before compression instead of being stored with a wrong length.
- A damaged last frame that happens to end in a zero byte is reported as damage; only a run of at least 8 zero bytes at the end is taken for a crash. The Python verifier and `docs/FORMAT.md` follow the same rule.
- The ML-DSA and SLH-DSA fuzz targets now reach both security levels with inputs long enough to verify.
- The docs name ML-DSA-87 and SLH-DSA-SHA2-256s as the defaults for new databases, and give the right record growth for SLH-DSA.

- Two backup clerks on one folder take turns, and a clerk never removes a backup newer than its own, so the folder is never left empty; a backup another clerk already removed counts as removed.
- Only names the clerk writes (`<db>.<15-digit time>.vathidb-backup`) count as backups, so a copy the user named is never pruned.
- Each backup keeps the database's renewals beside it and carries the database's time from before it was read, so health never calls a copy missing a late write fresh.
- A witness key file with bytes that are not text is refused instead of replaced with a new key.
- A damaged witness pin is refused, naming the file, instead of being replaced by whatever key answers; new pins are written whole.
- With several witnesses, one that can't be reached for its key counts as one failed answer, so the quorum decides; connection errors name the witness.
- An access log only drops a cut last line that starts as the next entry would, so another file given as the log is refused and kept.
- `get_for` says the keyring file is missing (`KeyringMissing`) instead of calling the subject shredded.
- A key rotation keeps the owner's signature level and SLH-DSA, and the access log and subject keyring keep working when the rotation came before the first record.
- `trust` and `add_slh_key` no longer return Ok while ignoring a different key: a stronger key raises the signer's level, any other is refused.
- A signer whose ML-DSA key differs from the registered one gets an error naming the cause.
- Seals must come in order, at most one per author for a batch, so a copied seal and commit can't be added to a file; open, the keyless audit and the Python verifier all check it.
- `verify` says `Conflict` when another program rewrote the file, instead of calling it corrupt.
- A password change, recovery key or key rotation writes a new checkpoint, so opens stay fast.
- `witness-key` and `witness-vkey` never make a new key; a mistyped folder is an error.
- The signer watcher reports a signer raised to a higher level as news, not as a replaced key.
- SQL: `ON a.x = b._key` matches the joined document's key; RIGHT, FULL, CROSS and NATURAL JOIN are refused instead of run as an inner join; with one collection, `u.age`, `users.age` and `age` all name the same field, and rows keep their shape; a join path naming no collection in FROM, a dotted collection joined without AS, and two output fields with one name are refused.
- SQL conditions joined with AND use field indexes.
- Whole-number sums stay exact whenever the total fits, whatever the order.
- Numbers with many digits come back from queries exactly and are found by their own value.
- `get` and `doc` refuse a record that is not text instead of changing its bytes.
- `vathidb repair <file>` and `store::repair` cut a log damaged by a crash back to its last good commit, keep the damaged file beside it and say how much was cut; no password needed.
- A failed sync makes the next write rewrite the whole file through a temp file, instead of appending after bytes the disk may have dropped.
- Open moves the anchor only after syncing the file, so a power cut never leaves the anchor ahead of the log.
- A failed folder sync after a rewrite is reported instead of ignored; file systems that can't sync folders are still fine.
- A failed rewrite or backup removes its temp file, and the backup clerk clears its own stale ones.
- The lock also holds the database file itself on Unix, so deleting `<db>.lock` while programs run never lets two writers in.
- The backup clerk compares with the newest backup that passes its check, skipping damaged ones; remembers the newest backup across runs, so an unchanged database is not saved again; and refuses a copy with fewer key rotations, retirements or signers than the newest backup.
- Restoring a backup: `vathidb accept-restore <file>` and `OpenOptions::accept_older_copy` accept a backup or older copy put back on purpose, after the password; the rollback error now says so. Every other check still runs.
- A checkpoint covers only the bytes the store itself verified or wrote, never the file as it is when the checkpoint is taken.
- A crash that leaves zeros from inside the last write to the end of the file drops only that write; before, the whole database could fail to open. The independent verifier and FORMAT.md follow the same rule.
- A database opened through a symbolic link is rewritten in place, with one lock for both names; before, a password change replaced the link with a separate file.
- A database named without a folder has its folder synced after a rewrite, as with `./name`.
- `publish` never writes through a link left at its temporary file name.
- A panic inside a `batch` closure undoes the batch as an error does; before, the store stayed in batch mode and later writes were not saved.
- The backup clerk removes no old backup when the key slots change, and always keeps the newest backup with the long-standing slots, so garbled slots can't wear away the backups the password opens.
- CI pins the version of every tool and Rust toolchain it installs, and checks that the minimum Rust version in `Cargo.toml` still builds.
- The access log survives a crash in the middle of a line, and several sessions can log to one file; before, both made the log fail as tampered. Appends take `<log>.lock`.
- A write is refused when another program changed the password or keys since the store was opened, even if the file kept its length; before, the write went through and nobody could open the file.
- A password change, key file change or key rotation that fails to save is undone completely, so the old password and recovery key keep working and the next write doesn't finish it.
- When the file was replaced but its folder couldn't be synced, the store keeps the saved keys instead of the old ones, so later writes stay readable.
- `merkle::verify_inclusion` takes the record's index and the number of records from the caller, so a proof can't be passed off at another position.
- The backup clerk saves a new copy when its last backup is gone from the folder, even if the database didn't change.
- The key keeper reports Argon2id passes and lanes below the minimum, not only memory.
- CLI: a closed pipe no longer panics, an empty `VATHIDB_STATE_DIR` counts as unset, and an unusable anchor folder is reported before a new database is made.
- A file that is empty or isn't a database is reported as such, with a new `NotADatabase` error, instead of as a JSON error.
- A rollback witness moves an anchor only for saves signed by the database's owner, and a changed anchor is reported as such instead of as a wrong password.
- Error text quoted from a witness or a file is shown with control characters escaped.
- The access log accepts only lines exactly as they were signed.
- A B+ tree page file's entry count is taken from its checked pages, not from the footer.
- A version 8 log must start with its own format name's magic and keep checked frame headers.
- CLI: every command refuses extra arguments instead of dropping them; reads on a missing database say "no database" and leave no lock file, whatever the password; workers name a missing database; `--key-file` is refused by commands that never use it, and a missing key file is named; `restore-test` with an extra argument gets a usage message; worker findings and bad recovery keys are no longer called io errors or index keys.
- A recovery key typed in capital letters is accepted.
- Backup clerk: refuses a database that no longer extends its newest backup (an older copy put back) instead of saving it and pruning the good ones; never reuses a backup name; finishes a pruning that failed on the next pass, even if the database did not change.
- Health reports a database folder anyone can write, where the file could be replaced.
- The tamper drill runs on format 1 and 2 files instead of calling them corrupt.
- The witness writes its key file whole and synced, and replaces a key file a crash left empty or cut short.
- CLI: `backup --keep 0` and an empty backup folder are usage errors; `watch` refuses `--once` with other arguments instead of ignoring them or running forever.
- A database whose key epoch was sealed before AES-256-GCM-SIV opens again: an epoch entry has no cipher label, so its root is tried with the current scheme and then with the earlier AES-256-GCM one.
- SQL edge cases: `=` and `!=` and `GROUP BY` treat 1 and 1.0 as the same number; a collection alias without a join (`FROM people p`) resolves `p.name`; conditions nested deeper than 64 levels are refused instead of overflowing the stack; a join on whole numbers above 2^53 now has a test.
- The dependency audit also runs daily, so a new advisory on an unchanged lock file is noticed.
- A release runs only from a commit on main, after the audit, licence checks and tests pass, and every published file (checksums and SBOM included) gets signed provenance.
- The fuzz lock file uses the same versions as the shipped one, and Dependabot updates it and the npm lock file.
- Document queries compare whole numbers exactly, so filters, sorts, `MIN`, `MAX`, joins and field indexes keep values above 2^53 apart instead of treating close ones as equal.
- The backup clerk copies only the bytes up to the last commit, so a write in progress or cut short no longer makes the newest backup fail the restore tester.
- Backups are ordered by the time in their names, not by name, so with several databases in one folder the restore tester checks the most recent backup, the health monitor looks at its own database's newest backup, and pruning removes only that database's old backups.
- `vathidb search` reads `--limit N` anywhere after the field, as `find` does, and a `--limit` with no value is a usage error instead of a search word.
- The password strength check refuses a password that is not valid UTF-8 instead of judging each invalid byte as a replacement character, so a common password with a stray byte no longer passes.
- The issue form's security link points at this repository again, SECURITY.md gives the private report link directly and a safe harbor for good-faith research, and its practices list matches the code (`forbid(unsafe_code)`, HMAC and HKDF written from their RFCs).
- A record from before format version 5 carrying a `cipher`, `labels` or `time` field is refused by open and the keyless audit, since such a record signs none of them.
- A write is refused with `VathiDbError::TimeAhead` when the last record's signed time is more than 10 minutes ahead of the clock, instead of dating the new record, and every later one, that far ahead.
- The release workflow builds in a job that can only read the repository and keeps no token on disk; a separate job, which never builds code, attests and publishes the built files.
- A pinned rollback witness now signs its answer to a load, including an answer that it holds no anchor, together with a fresh nonce from the client, and the client refuses any answer without a valid signature.
- The ML-DSA seed copy made during key generation, and a new identity's random seed, are now wiped from memory. Every secret key type, including the signing keys from `ed25519-dalek`, `ml-dsa` and `slh-dsa`, is checked at build time to wipe itself on drop.
- Changing the password compared the root secret from the old password with a plain comparison; it is now constant time.
- `deny.toml` bans post-quantum crates with known timing or verification flaws (`pqc_kyber`, `ml-dsa` before 0.1.2) or no maintainer (`pqcrypto-mlkem`).
- docs/CRYPTOGRAPHY.md now gives the signed message (with its `cipher=` and `time=` fields) and the record hash (signatures as hex text, with the `|pq|` and `|slh|` parts) exactly as the code computes them, so an independent verifier built from it accepts valid records. It also says that HMAC and HKDF are built in-house, that HKDF expands the random root secret, and which labels carry no database name. A test checks the signed message and hash against the document.
- CODEOWNERS and CONTRIBUTING.md now name `src/crypto/` and `src/signing/` (and the key slot and key epoch code) for the extra review, instead of `src/crypto.rs` and `src/signing.rs`, which no longer exist. A test checks that every path they name exists.
- CI and `scripts/check.sh` now run `cargo deny` with a `deny.toml` that allows only MIT, Apache-2.0 and BSD licences, crates.io as the only source, and no wildcard versions, as SECURITY.md already said. `unicode-ident`, a build-time dependency that also carries the Unicode-3.0 licence, is a listed exception.
- `fuzz/Cargo.lock` is now committed. The fuzz workflow checks that it is current before building, and the dependency audit in CI and `scripts/check.sh` scans it too. Before, every fuzz run resolved the newest dependency versions, which were never audited and could not be rebuilt later.
- The checkpoint file is padded before it is encrypted (at least 4 KiB, then the record size steps), so its size no longer shows the length of document keys and collection names. Checkpoints written before this are still used.
- Opening a database, and the keyless audit, now refuse a log entry with a field the format does not define, in records, commits, key slots and Argon2id settings, so the file must hold exactly what was committed.
- The first write to a file upgraded from format 1 to 4, or right after a key rotation, now uses the new epoch's keys, also inside a batch.
- `merkle::verify_consistency` takes the old and new tree sizes the caller knows, next to each root, and checks them against the proof; a proof from an empty tree now also requires the old root to be the empty tree's root.
- CI and `scripts/check.sh` now build and test with `--locked`, so they fail when `Cargo.lock` does not match `Cargo.toml` instead of quietly testing dependency versions the audit never checked.
- `vathidb recover`, and opening with a recovery key, on a database that has no recovery key now fails with `NoRecoveryKey` ("this database has no recovery key") instead of "wrong password or tampered file header". The slot kinds are stored in the clear, so this reveals nothing new.
- A failed sync after an append no longer leaves the open store refusing every later write with `Conflict`. The entries are in the file at that point, so the store now keeps them in memory, as a fresh open would show them, and returns the sync error. A failed write is cut back to the last commit.
- A document whose record reached the file before a failed anchor update is now in the open store's index. Before, the store did not list it, and retrying the insert wrote it a second time.
- Opening a format 1 to 3 database with a rollback anchor and closing it without writing no longer makes the next open report a rollback. The anchor was saved with the owner's ML-DSA key, which is added in memory only until the next write.
- The restore tester now checks that the newest backup is complete and extends the history of the previous backup of the same database, record by record. A backup cut short, or a backup of another database with the same number of records, passed before. A fresh tester, as `restore-test` uses, now catches both.
- The verifier, backup clerk and the other background workers now check format version 1 and 2 files. They reported such a file as corrupt, and the backup clerk saved no backup of it until something wrote to the database.
- The keyless audit, and so the verifier, backup clerk and key keeper, now refuses what a full open refuses: a repeated commit, a second header entry, a log with no commit, and entries not allowed in the file's version. Key slots written after the last commit no longer count.
- Closing one store no longer unlocks the memory page that also holds another open store's keys. Locks are now counted per page, so a page is unlocked only when the last store using it closes. On Windows the old behaviour also made debug builds panic while closing a store.
- The verifier now reports a trusted signer whose key was swapped for another. It compared only how many signers the file listed, so replacing one key with an outsider's, without the password, passed every later check.
- Every GitHub Actions step in CI is pinned to a full commit hash, with its version in a comment, so a moved or replaced tag can no longer change what runs in CI. A test checks that every workflow stays pinned.
- The key keeper now reports a key slot replaced by one of the same kind, such as a new recovery key or a second password change. Before, it compared only the kinds of slots, so someone who knew the password could swap in a recovery key only they held without it being noted.
- A backup file named with a time in the future no longer makes the backup clerk delete each new backup right after saving it, or pass as the newest backup to the restore tester. Both workers now report such a file as an error, and pruning never removes the backup just saved.
- serde 1.0.229, which its authors withdrew, is replaced by 1.0.230, and the dependency audit in CI now fails on any withdrawn (yanked) crate.
- The backup clerk now saves a new backup after any change to the file, not only after a new record. A password change, a new recovery key or a new trusted signer was skipped as unchanged, so the newest backup still opened with the old password.
- Lower Argon2id upper limits: 2 GiB of memory, 16 passes, and at most 4 GiB of memory times passes per key slot (was 4 GiB and 64 passes, up to 256 GiB of work). A hostile file could make one open run for a very long time before any check. The default (256 MiB, 3 passes) and the minimum are unchanged; databases created with settings above the new limits no longer open.
- Hex in the database file must now be lower-case, as vathidb always writes it. Upper-case hex changed a record's hash but not its signature, so the keyless audit accepted a changed file; both the audit and a full open now reject it. The `signer-check` allow-list still accepts keys in either case.
- A commit entry repeated with no change since the commit before it is now rejected as `Corrupt` on open. Before, a log with a copied commit opened normally, so a spliced log was not reported.
- The rollback anchor now also records how many trusted signers, ML-DSA keys and SLH-DSA keys the file has. Restoring an older copy with the same records but fewer signer keys, such as one from before SLH-DSA was turned on, now fails with `SettingsRolledBack` instead of opening without the stronger signatures. Anchors saved by earlier versions are still accepted and are upgraded on the next open.
- Only key slots covered by the last commit unlock a database. A slot appended after the commit, such as an old password's slot copied in, no longer opens it. Every slot field must now be lower-case hex or a known cipher label, so a forged slot list can no longer give the same commit-tag label as the real one; a malformed slot is rejected as `Authentication`.
- A damaged frame header is no longer mistaken for a write cut short. One flipped bit in a frame's length, or anywhere in the last frame, made the rest of the log look torn, so committed changes were dropped without an error. New log files (magic `VATHILG2`) give each frame header its own CRC-32, and only a file that ends inside its last frame, or whose last frame runs into zeros left by a crash, is treated as torn; any other damage is reported as `Corrupt`. Existing files open and append as before, and get checked headers when the whole file is rewritten, for example by a password change.

- CI audit job installs a prebuilt `cargo-audit` instead of compiling it from source on every run
- CI workflow was invalid (`hashFiles` is not allowed in job-level `if`)

### Security

- `serde_json` 1.0.157 fixes RUSTSEC-2026-0650 (stack overflow when parsing untrusted input), RUSTSEC-2026-0649 and RUSTSEC-2026-0659. Database entries are parsed with it, so a crafted file could crash the process.

- Stronger Argon2id default for new databases: 256 MiB, 3 passes, 4 lanes (was 19 MiB, 2, 1). The OWASP minimum is still accepted, so existing databases open unchanged.
- The CLI refuses weak passwords for new databases (under 12 characters, or a zxcvbn score below 3).
- Format version 5: record signatures carry a domain label and the database's salt, and record encryption uses the database and record id as associated data, so a record can't be moved to another database or position. Version 1 to 4 files still open and are rewritten on the next write.
- Ed25519 signatures are checked with `verify_strict`.
- Two programs writing the same database can no longer erase each other's commits: writes take a lock file, and a write from a stale view fails with the new `Conflict` error.
- New database, temp and anchor files are created readable by their owner only (Unix), and anchor files are fsynced before being renamed into place.
- Key slots (format version 5): a new database's root secret is random, and the password only unlocks it. `Store::change_password` replaces the password without re-encrypting anything and rewrites the file without the old slot. `Store::add_recovery_key` creates a 256-bit recovery key that opens the database (`OpenOptions::open_with_recovery_key`). Files from before key slots get a password slot on their next write. CLI: `passwd`, `recovery-key`, `recover`.
- Weak passwords are refused by the library, not only the CLI: when creating a database and when changing its password (new error `WeakPassword`).
- Record plaintext is padded to size steps (256 bytes to 64 KiB by powers of two, then by 64 KiB), so the file no longer shows exact sizes.
- The keys are locked in memory where the OS allows it, so they are not written to swap, and the CLI turns off core dumps on Unix.
- Red-team fixes:

  - Every record from format version 5 on is encrypted with its own key (HKDF from the encryption key and the record's database and id), so random nonces can never collide under one key, however many records a database holds.
  - New records are verified before they are written. A faulty signature (a hardware fault, or one injected on purpose, which can leak the signing key) can no longer reach the file and make it unreadable.
  - A failed write could leave memory out of step with the file, so the next write produced a database that could not be opened: the in-memory signer list was not undone when encryption failed, and a record was undone even when only the anchor update failed after it was saved. Both fixed.
  - Temp files are now `<name>.vathidb-tmp` instead of replacing the extension with `.tmp`, which could overwrite another file of the user's (`notes` → `notes.tmp`). They are created fresh and never through a symlink.
  - The CLI shows control and text-direction characters as escapes when printing to a terminal, so stored data can't send escape sequences to it. Output to a pipe is unchanged.
  - Detecting the file format reads 8 bytes instead of the whole file, and the anchor folder is synced after each update.

- Hybrid post-quantum signatures: every new record is signed with Ed25519 and ML-DSA-65 (NIST FIPS 204), and both must verify. Signers' ML-DSA keys are stored in the log and covered by the commit tags. Format version 4; files from versions 1 to 3 still open, and their new records are hybrid-signed.
- Upgrade `ed25519-dalek` to 3.0, which uses the patched `curve25519-dalek` 5.1 (fixes RUSTSEC-2026-0620, a scalar multiplication bug in the AVX-512 backend). Signing keys are now created from 32 bytes of OS randomness with `SigningKey::from_bytes`.
- Only trusted signers can write records; the trusted list, record count and head hash are protected by an HMAC-SHA256 header tag. Previously an attacker could delete or reorder records and re-sign the whole chain with their own key.
- Dropping the newest records (truncation) is now detected.
- Keys are split with HKDF: separate keys for encryption, the header MAC and the owner identity.
- The CLI no longer takes the password as an argument, where it leaked into shell history and process lists. It prompts with hidden input (asking twice for a new store) or reads one line from stdin when piped.
- Keys, the Argon2id master key and decrypted plaintext are wiped from memory when dropped (`zeroize`).
- Rollback protection: restoring an older copy of the database file, or a different history, is detected using an HMAC-protected anchor (latest record count and head hash) kept outside the file. New errors `RolledBack` and `HistoryMismatch`. Library users opt in with `Store::open_with_anchor`; the CLI always uses it.
