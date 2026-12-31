# Architecture

## Modules

```
src/
  lib.rs            Public API
  error.rs          Error types
  encoding.rs       Hex helpers
  crypto/
    kdf.rs          Argon2id settings: defaults, safe bounds, canonical label
    keys.rs         Argon2id master key, HKDF split into per-purpose keys
    aead.rs         AES-256-GCM and AES-256-GCM-SIV encrypt/decrypt
    layered.rs      Two layers: AES-256-GCM-SIV inside XChaCha20-Poly1305
    mac.rs          HMAC-SHA256 tag and constant-time check
  workers/
    mod.rs          Runner: one thread per worker, an interval, a report channel, clean stop
    verifier.rs     Keyless background check: chain, signatures, history only grows
  btree/
    mod.rs          B+ tree: get, arena of nodes, sizes
    node.rs         Leaf and internal nodes, child lookup
    insert.rs       Insert, leaf and internal splits, new root
    remove.rs       Remove, borrow from a sibling, merge, root shrink
    range.rs        Ordered range scans over the linked leaves
    check.rs        Invariant checker used by tests and fuzzing
    auth.rs         Node hashes, range proofs and their checks
    hashed.rs       Root hash and proofs of the in-memory tree
    disk.rs         Page files: write a tree, read nodes on demand, checked by hash
  docs/
    mod.rs          Collections index: one B+ tree per collection, history per key
    op.rs           Document operation format inside an encrypted record
  index/
    key.rs          Order-preserving index keys (byte order = value order)
    number.rs       Exact number encoding: integers and floats by mathematical value
  signing/
    mod.rs          Hybrid identity: Ed25519 and ML-DSA keys from one seed
    pq.rs           ML-DSA-65 and ML-DSA-87 (FIPS 204) keys, signing and verification
    slh.rs          SLH-DSA-SHA2-128s and 256s (FIPS 205) keys, signing and verification
  chain.rs          Record type, signing, SHA-256 hashing, genesis
  store/
    mod.rs          Store: open / put / get / trust / verify
    documents.rs    insert / update / delete / get_doc / keys / history
    load.rs         Create and open stores, upgrade older formats
    slots.rs        Key slots: the root secret encrypted per password or recovery key
    keyslots.rs     Change the password, add a recovery key
    lock.rs         Lock file so only one process opens or writes at a time
    signers.rs      Trusted signers' ML-DSA keys and when they apply
    options.rs      OpenOptions builder (Argon2id settings, anchor)
    log.rs          Append-only log: framing, CRC-32 checks, torn-write recovery, fsync
    entry.rs        Log entry types (init, signer, record, commit)
    replay.rs       Rebuild state from the log, checking every commit tag
    persist.rs      Append a change plus a commit, or write a full log once
    header.rs       Authenticated header (trusted signers, count, head hash)
    anchor.rs       Rollback anchor kept outside the file (Anchor trait, FileAnchor)
    verify.rs       Chain verification
  witness/          Rollback witness: anchors kept on another machine (Book, serve, WitnessAnchor, QuorumAnchor, cosignatures)
  bin/vathidb/
    main.rs         Command-line tool
    commands.rs     Commands, parsed and checked before the password prompt
    password.rs     Hidden password prompt, or one line from stdin
    state.rs        Per-user folder for rollback anchors
```

Rule: no file over 300 lines; logic is split into small, reusable functions.

## Keys

```
password ──Argon2id(slot salt)──> slot key ──two layers──┐
recovery key ──HKDF(slot salt)──> slot key ──two layers──┤ key slots
                                                          ▼
                     random root secret ──HKDF(salt)──> encryption key  (two layers, one subkey per record)
                                                    ├─> header MAC key  (HMAC-SHA256)
                                                    ├─> owner seed      (Ed25519 + ML-DSA identity)
                                                    └─> anchor MAC key  (HMAC-SHA256)
```

Each key has one job. A new database gets a random 256-bit root secret, and every other key comes from it. The root secret is stored only inside key slots, each encrypting it with a key made from one password or recovery key; the slot's database, kind, salt and Argon2id settings are its associated data, so changing any of them breaks it.

- **Changing the password** writes a new password slot and rewrites the file without the old one. No record is re-encrypted.
- **A recovery key** (256 random bits, shown once as 64 hex digits) is a second slot and opens the database without the password.
- **Rotating the keys** (`Store::rotate_keys`) starts a key epoch: a new random root secret for every record written from then on, and a new owner identity, which is trusted at once; the old owner identity is retired from that point. A `key_epoch` entry holds the previous root, encrypted with keys from the new one, so the current secret still reads older records, while the old root reads nothing newer. The file is rewritten with new slots; a recovery key is replaced by a new one. The next anchor save uses the new epoch's key, with the old owner key's signature handing the anchor to the new one, so a witness then refuses saves made with the old password; until that save, an anchor under any epoch's key is read, so a crash between the rewrite and the save can't lock the database.
- At most 8 slots are accepted, so a file can't force endless Argon2id work.

The keys are kept in one heap allocation that is locked in memory where the OS allows it, so they are not written to swap. The CLI also turns off core dumps on Unix.

## File format (version 8: append-only log)

```
VATHILG2                                           8 magic bytes
[len u32][crc32 u32][header crc32 u32][entry]  one frame per entry
[len u32][crc32 u32][header crc32 u32][entry]
...
```

The first CRC-32 covers the entry, the second the 8 header bytes before it, so a damaged length
is never mistaken for a write cut short. Version 7 files, which start with `VATHILOG`, have
frames without the header checksum; they open as before.

From version 8 each entry is binary, with exactly one encoding per value and hex fields stored as
raw bytes, about half the size of the JSON entries of version 7. [FORMAT.md](FORMAT.md) gives
every byte, and `tests/format_v8.rs` holds test vectors made by a separate encoder written from
that page. Version 7 files open as before and are rewritten as version 8, with checked frame headers,
on their next write; a file that mixes JSON and binary entries is refused.

Entries, in order:

| Entry            | Holds                                                                                                                                          |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `init`           | Always first: format version, salt, Argon2id settings for new password slots, name                                                             |
| `key_slot`       | The root secret encrypted for the password or a recovery key                                                                                   |
| `key_epoch`      | New keys for records from `since` on; the previous root secret, encrypted with them (version 7 on)                                             |
| `signer`         | A trusted signer's Ed25519 public key                                                                                                          |
| `pq_signer`      | That signer's ML-DSA public key, required on its records from `since` on                                                                       |
| `slh_signer`     | That signer's SLH-DSA public key, required on its records from `since` on (version 7 on)                                                       |
| `signer_retired` | A retired signer; its records from `until` on are refused (version 7 on)                                                                       |
| `grant`          | A signer limited to documents in the named collections from record `since` on (version 8 on)                                                   |
| `seal`           | One author's ML-DSA (and SLH-DSA) signatures over a batch, in place of each record's (version 7 on)                                            |
| `record`         | One encrypted record (`id`, `prev_hash`, `ciphertext`, `author`, `signature`, `pq_signature`, `slh_signature`, `db`, `cipher`)                 |
| `commit`         | Ends each change; HMAC-SHA256 tag over the version, settings, salt, trusted signers, record count, head hash and Merkle `root` of every record |

A new database is written once as `init`, the owner's `signer` and a `commit`. Every later change only **appends** its entries plus a `commit`, then calls `fsync`.

The CRC-32 checksums only detect accidental damage such as torn writes. Tampering is caught by the commit tags, signatures and hash chain.

Files from before version 7 are refused.

## Concurrent access

Opening and writing take an exclusive lock on `<database>.lock` and, on Unix, on the database file itself, each checked to still be the file at its path. Each store remembers the file length it last saw; if the file has a different length at its next write, another process has written since, and the write fails with `Conflict` instead of cutting off that process's commits. Open the database again to continue.

## Documents and collections

A document lives in a named collection under a key. Every `insert`, `update` and `delete` is stored as one record, so every version of every document stays in the signed, hash-chained log.

- **Inside the ciphertext**: the record plaintext is a document operation: a reserved prefix, the action (put or delete), the collection name, the key and the body. Collection names, keys and bodies are therefore never visible on disk. Plain `put` data may not start with the reserved prefix.
- **Index**: on open, after every tag and signature has been verified, each record is decrypted and document operations are applied to an in-memory index: one B+ tree per collection, from the order-preserving encoding of the key to the record holding its latest version, plus the list of every record that changed each key.
- **Point-in-time reads**: `as_of(len)` returns a view of the first `len` records. Records are never changed, so a view needs no copy: a document's version in it is the last change to its key before `len`, unless that change deleted it.
- **Readers on other threads**: the store keeps records, keys and the document index behind shared pointers. `reader()` copies the pointers into a `Reader` that is `Send` and `Sync`, so other threads read and query a frozen view while the one writer goes on. A write that changes the document index copies it first if a reader still holds it. Keys stay locked in memory until the last holder drops them.
- **Signed times**: each new record carries `time`, milliseconds since 1970 UTC, inside its signed message (`…|cipher=<c>|time=<t>|<id>|…`), so its author vouches for it. A new record's time is the clock or the previous record's time, whichever is later (a previous time more than 10 minutes ahead of the clock is refused with `TimeAhead`), and verification refuses a time earlier than the one before it, or a record without a time after one with it. Times therefore never go backwards, and `between(start, end)` and `as_of_time(t)` find records by binary search. Records from before signed times count as time 0. A time is the author's claim, not proof from a clock outside the database.
- **Queries**: `find` decrypts each live document of one collection, in key order, parses it as JSON and keeps those that meet every filter; documents that are not JSON are skipped, and so are the rare JSON documents a query can't read: a number beyond the range of a 64-bit float (such as `1e400`) or nesting deeper than 128 levels. Rows are then sorted (stably, so equal rows keep key order; missing fields last), paged and cut down to the chosen fields. A query on a view reads the versions in that view. Without a field index, a query reads the whole collection.
- **SQL subset**: `Query::sql` tokenizes the text and parses it by recursive descent into the same `Query` the builder makes (`OR` binds looser than `AND`, which binds looser than `NOT`), so SQL and builder queries run, and use field indexes, the same way. `GROUP BY` and the aggregates `COUNT`, `SUM`, `AVG`, `MIN` and `MAX` run after filtering and before sorting, so `ORDER BY` and `LIMIT` apply to the groups; plain fields in a grouped `SELECT` must be in `GROUP BY`. Whole-number sums stay exact while they fit in an i64. Joins (`JOIN`, `LEFT JOIN`, on one equal field) are hash joins: each joined collection's documents are grouped by the compared value, then each row looks up its matches. Joined rows hold each document under its collection's name or alias, with its key at `_key`, and filters run after joining, so a joined query reads every document of each collection it names and uses no field index.
- **Field indexes**: `create_index(collection, path)` adds a B+ tree from the encoded value at a JSON field path (numbers as floats; a float can round several whole numbers to one value, so strict ranges include it and the filter, which compares whole numbers exactly, drops the equal ones; text; booleans) plus the record id, to that document's latest version. It lives in memory, is kept current by every document write (and restored with the rest of the index when a batch fails), and is created again after each open. `find` on a view of now uses the first filter on an indexed field (equal, ranges, string prefix) to pick candidate keys, then still checks every filter on each candidate, so the result is always the same as a full scan.
- **Full-text search**: `create_text_index(collection, path)` keeps, for each word of that text field, the documents holding it and how often, plus each document's word count. Words are split at spaces, controls, ASCII symbols and the Unicode punctuation blocks, so the vowel signs of scripts such as Telugu stay inside their word, and are lower-cased. `search` scores each document holding a query word with BM25 (k1 = 1.2, b = 0.75; Robertson and Zaragoza, _The Probabilistic Relevance Framework: BM25 and Beyond_, 2009) and returns the best first. Like field indexes, text indexes live in memory and follow every write.
- **Rules**: `insert` fails if the key exists; `update` and `delete` fail if it does not. A deleted key can be inserted again. Names are 1 to 255 bytes of UTF-8 without control characters.

## Hybrid signatures

Every signer has two key pairs derived from one 32-byte seed: an Ed25519 key (the seed itself) and an ML-DSA key (from the seed through HKDF, label `vathidb v1 ml-dsa-87 seed` at the high level, the default for a new database's owner, or `vathidb v1 ml-dsa-65 seed` at the standard level). New records carry both signatures over the same bytes. A signer's ML-DSA key is stored once, in a `pq_signer` entry with the record number from which it applies; from that record on, both signatures must verify. Records written before a signer had an ML-DSA key (by an earlier version) need only the Ed25519 signature. ML-DSA keys are covered by the commit tags.

## Crash safety

- **Torn write at the end** (power cut mid-append): the file ends inside the last frame, or the last frame runs into zeros a crash left in place of unsynced data, so it is ignored.
- **Entries without a commit**: they were never acknowledged, so they are dropped on open and cut off before the next append.
- **Damage anywhere else**: a header or entry that fails its checksum is an error (`Corrupt`), never silently skipped, including in the last frame. Files with frames from before header checksums still treat a bad last frame, or a length that runs past the end, as a torn write.
- **New or upgraded files** are written to a temp file, fsynced, then atomically renamed.
- **Failed sync**: a kernel may drop pages whose sync failed and still mark them clean, so the
  writer at once rewrites the whole file that way, still holding the lock. No other program, publish,
  renewal or checkpoint ever sees records the disk may not keep; if the rewrite fails too, publish
  and renew refuse until a write succeeds. A key rotation or new recovery key that is in the file
  when a later step fails returns the new key inside the error (`NewKeyNotFinished`).
- **Model checked**: `spec/Commit.tla` models a batch's append, sync and anchor update, and a crash at every point (keeping what was synced and any prefix of the rest, possibly torn). TLC checks that a crash never looks like a rollback, acknowledged records survive, the log ends at a commit after recovery, and the anchor never runs ahead of the synced log. Moving the anchor update before the sync makes TLC report a violation.

## Write path (`put`)

1. Reject the author if their public key is not trusted
2. Plaintext → padded to a size step → AES-256-GCM-SIV, then XChaCha20-Poly1305, each with its own subkey of the record's key and a fresh random nonce, bound to the database and record id → ciphertext
3. `prev_hash` = hash of the last record (or genesis)
4. Author signs `vathidb record v2 ‖ db ‖ cipher ‖ time ‖ id ‖ prev_hash ‖ ciphertext ‖ author` with both keys (the exact text is in FORMAT.md, section 3)
5. Append a `record` and a `commit` entry to the log, then `fsync`
6. If an anchor is set, save the new count and head hash to it (after the log, so a crash leaves the anchor behind, never ahead)

## Read path (`get`)

1. On open: read the log, check `init` (version, settings), derive the keys, replay entries and check the tag at every `commit`, keep the state at the last commit, then verify every hash link, signature and signer, 4,096 records at a time
2. Memory keeps, for each record, its hash, its place and length in the file, and the fields reads and checks need (id, author, time, cipher label); signatures and ciphertext are read back from the file when needed. A read checks the entry it reads against the kept hash, so a file changed since open fails. After a rewrite (key rotation, upgrade) records move; a reader made before it finds them again by id and hash
3. If an anchor is set: fail if the file has fewer records than the anchor (`RolledBack`) or if the anchored record differs (`HistoryMismatch`), or if it has fewer trusted signers, ML-DSA or SLH-DSA keys, retirements, grants or councils than the anchor (`SettingsRolledBack`), then move the anchor forward
4. Decrypt the requested record; the GCM tag check rejects a wrong key or tampering

## Index keys

Index keys are encoded so that comparing their bytes gives the same order as comparing the values. A B+ tree can then compare keys with a plain byte comparison.

| Type   | Encoding                                                                                                               |
| ------ | ---------------------------------------------------------------------------------------------------------------------- |
| Null   | `0x05`                                                                                                                 |
| Bool   | `0x10` (false), `0x11` (true)                                                                                          |
| Number | `0x20`, sign class (`01` negative, `02` zero, `03` positive), 16-bit exponent, 64-bit mantissa; inverted for negatives |
| Text   | `0x30`, UTF-8 bytes with `00` escaped as `00 FF`, then `00 00`                                                         |
| Bytes  | `0x40`, same escaping as text                                                                                          |

- **Exact numbers**: integers and floats are compared by mathematical value, including integers above 2^53 that have no exact float. Equal values encode identically (`42` and `42.0`), so no extra type information is stored. NaN is rejected; `-0.0` equals `0.0`.
- **Prefix-free**: no encoded value is a prefix of another, so compound keys are plain concatenations.
- **Descending** components have every byte inverted.
- **Uniqueness**: secondary index keys get the record ID appended (8 bytes, big-endian).
- **Ranges**: all keys for one value lie between its encoding and `prefix_end` of it.

Correctness is checked by property tests (100,000 random cases) and a fuzz target (`key_order`) that compare byte order against value order.

## B+ tree index

An in-memory B+ tree maps byte keys to record IDs (`u64`). It is the structure every index will use.

- **Values only in leaves**; internal nodes hold separator keys. Child `i` covers keys in `[keys[i-1], keys[i])`.
- **Leaves are linked** left to right, so a range scan finds its first key and then walks the leaves.
- **Order** (maximum children per node) is set per tree, minimum 3. Nodes hold at most `order - 1` keys; non-root nodes stay at least half full.
- **Insert** splits a full node in two and pushes a separator up; when the root splits, the tree grows one level.
- **Remove** fixes an underfull node by **borrowing** an entry from a sibling, or **merging** with one when neither can spare an entry; when the root runs out of keys, the tree shrinks one level.
- Nodes live in an arena (a vector) and are referenced by index; freed nodes are reused.
- `check_invariants` verifies sorted keys, node sizes, separator ranges, equal leaf depth, the leaf chain and the key count.

Correctness is checked by property tests that run random inserts, removes, lookups and range scans against the standard library's ordered map, checking every invariant after each operation, and by the `btree_ops` fuzz target.

### Authenticated tree and page files

Every node has a SHA-256 hash: a leaf hashes `0x00`, its key count and each `[key length][key][value]`; an internal node hashes `0x01`, its separators the same way, and its children's hashes. The root hash therefore commits to every entry and to the tree's shape.

- **Proofs**: `prove(start, end)` returns the nodes on the way to every leaf the range touches, with only the hash of each subtree beside it. `Proof::verify(root, start, end)` recomputes the root and returns the entries in the range. It fails if any child that could hold a key in the range is given only by its hash, or if a leaf holds a key outside the range its parent gives it. So a proof shows every entry in the range, and a missing key is proven absent. A point lookup is the range `[key, key]` (`prove_key`, `verify_key`).
- **Page files**: `write_pages(path)` writes the nodes children first, with each internal node holding its children's offsets and hashes, then a footer with the root's offset, the root hash and the entry count. `DiskTree` reads one node per level for `get`, and only the nodes a range touches for `range` and `prove`. It checks each node it reads against the hash its parent holds, starting from a root hash given by the caller (`open_expecting`) or read from the footer (`open`). A tree larger than memory can therefore be searched and proven, and a changed page fails as soon as it is read. Page files are written whole from a tree in memory.

## Rollback anchor

The database file can't prove it is the newest copy, so the latest record count, head hash and number of signer keys are also kept outside it. `FileAnchor` stores one small file per database, named by its salt, in a folder of your choice. The CLI uses `$VATHIDB_STATE_DIR/anchors`, or `~/.local/state/vathidb/anchors` (`%LOCALAPPDATA%\vathidb\anchors` on Windows). Each anchor is protected by an HMAC with its own key.

A rollback witness (`vathidb::witness`, `vathidb witness <dir> [address]`) keeps the anchors on another machine. Clients use `WitnessAnchor` (the CLI does when `VATHIDB_WITNESS` is set), which sends one line per request over TCP: `LOAD <salt> [<nonce>]` or `SAVE <salt> <anchor>`. A pinned client sends a fresh nonce with each load, and the witness signs its answer, the anchor or `NONE`, together with the salt and the nonce. The witness can't check the HMAC, but it refuses a save with fewer records, signer keys, retirements, grants or councils than it holds, or the same count with a different head, under one lock so two clients can't race past the check. Anchors also carry the Merkle root over the anchored records, covered by the HMAC. Once the witness holds a root, a save with more records is answered `NEED <count>`, and the client sends it again with a consistency proof from that count (`SAVE <salt> <anchor> <proof>`); the witness keeps the new anchor only if the proof shows the new root extends the one it holds. A history rebuilt with more records, which the old count rule would accept, is refused, and so is a later anchor without a root. If it can't be reached, open and writes fail rather than run unchecked.

A witness keeps an anchor only if it is exactly the text a store writes (no added fields, at most 4 KiB), so the owner can always read it back. With several witnesses, all are asked at once under one time limit: a save goes on once enough agree, a load waits half a second more for the rest, and an anchor whose tag or owner signature does not check out counts as no answer.

Each witness has a hybrid signing key (Ed25519 and ML-DSA-65, seed in `witness.key`) and answers a rooted save with `OK <cosignature>`: both signatures over the salt, count and Merkle root, so a witness can't later deny the state it accepted. The Ed25519 half is a standard checkpoint cosignature (C2SP tlog-cosignature v1, with its time in seconds), and `Store::signed_checkpoint` writes the state as a C2SP signed-note checkpoint (origin `vathidb/<salt>`, record count, base64 Merkle root, signed by the owner's Ed25519 key), so `Cosignature::note_line` can append each witness and standard transparency-log tools can check the result with the keys from `checkpoint_vkey` and `vathidb witness-vkey`. `KEY` returns the public key; `WitnessAnchor::pinned` refuses any rooted save whose cosignature doesn't verify under the pinned key, and the CLI pins each key in the state folder on first use. A trust policy (`TrustPolicy`, the CLI's `VATHIDB_TRUST` file) names each witness with its key, copied out of band from `vathidb witness-key`, and the quorum, so nothing is trusted on first use. `QuorumAnchor` spreads the anchor over n witnesses and needs `need` answers, with 2·need > n so any two quorums share a witness, and refuses a witness listed twice (same address or pinned key): load takes the newest anchor among the answers, and a save succeeds once `need` witnesses accept it.

## Batches

`Store::batch` runs a closure that writes records and documents through a `Batch`. Each record is chained, encrypted, signed and indexed in memory as usual, but the log entries are held back; when the closure returns `Ok`, they are written with one commit, one `sync_data` and one anchor update. If the closure or the write fails before the commit reaches the disk, the records, post-quantum keys and document index return to how they were before the batch. A crash before the commit leaves frames without a commit, which open drops and the next write cuts off, so a batch is kept whole or not at all.

Inside a batch each record gets only its Ed25519 signature. When the batch ends, each author who wrote in it adds one `seal`: ML-DSA (and SLH-DSA, if the author has that key) over the database salt, the author, the author's first record in the batch, the batch's last record and that record's hash. The hash chains back through every record of the batch, so a seal covers them all, and the post-quantum signing and verifying cost is paid once per author per batch instead of once per record. Seals are checked before they are written, and on open, `verify` and audits a record without its own post-quantum signatures must fall inside a valid seal by its author, made with the keys the record owed; a missing, changed or moved seal fails. `OpenOptions::strict_signing(true)` keeps full signatures on every record, for records that must stand alone as evidence.

## Merkle proofs

Every commit stores the Merkle root over all record hashes (`root`), and the commit tag covers it. The tree follows the layout of RFC 9162: leaves are `SHA-256(0x00 ‖ record hash)`, inner nodes `SHA-256(0x01 ‖ left ‖ right)`, split at the largest power of two. `Store::prove_record(id)` gives an inclusion proof that one record is under the root, and `Store::prove_append_only(n)` a consistency proof that the current records begin with the first `n`, unchanged; both have O(log n) hashes and are checked with `vathidb::merkle`, without the database or its password. The store keeps the subtree roots (the frontier), so a commit adds O(log n) hashes (more with a witness, which also gets a consistency proof), and checkpoints save them, so open does not reread the records to compute the next root. The keyless audit recomputes the root and refuses a file whose last commit stores another one. Commits written before roots were added have none, and get one from the next write.

## Checkpoints

Open normally checks every signature and decrypts every record to rebuild the document index. A checkpoint, kept in `<db>.vathidb-ckpt`, records how many records were already verified, the log length after them, a SHA-256 of those log bytes and the document index at that point. It is padded to at least 4 KiB, then to the same size steps as records, so its size does not show the length of the document keys inside, and encrypted with a key derived from the database keys. Open uses it only if it decrypts and the hash matches the current file exactly; then it verifies and indexes only the records after it. Otherwise open does a full check, so a missing, damaged or outdated checkpoint only costs time. One is written after every sixteenth of the records, and at least 1,000 records apart, or by `Store::checkpoint`, by writing a temporary file and renaming it. `Store::options().full_verify(true)` ignores it; `Store::check_checkpoint` then compares the checkpoint's document index and Merkle peaks with those built from the records, and `vathidb verify --full` does both and fails if they differ.

## Performance

Baseline numbers, with the machine, compiler and workload they were measured on, are in [BENCHMARKS.md](BENCHMARKS.md). In short, on a 4-core cloud VM: a put with fsync takes about 1.3 ms (mostly ML-DSA signing and the sync), a get of a 1 KiB record about 30 µs, and opening 20,000 entries about 0.9 s with a checkpoint or 6.9 s with full verification. B+ tree operations, from an earlier `cargo bench` run: inserting 100,000 keys takes about 70 ms, one lookup about 0.2 µs.

## Interfaces

| Interface                      | For                               |
| ------------------------------ | --------------------------------- |
| Rust library (`vathidb` crate) | Rust programs embedding the store |
| CLI (`vathidb`)                | Scripts and manual use            |
