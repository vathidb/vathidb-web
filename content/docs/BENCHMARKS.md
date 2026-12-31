# Benchmarks

Baseline numbers from `vathidb-bench`, recorded 2026-12-15. They are a reference for later changes on the same machine, not a comparison with other databases.

## Setup

| Item     | Value                                                                                     |
| -------- | ----------------------------------------------------------------------------------------- |
| Machine  | Cloud Linux VM, Intel Xeon @ 2.30 GHz, 4 cores                                            |
| OS       | Linux 6.18, files in `/tmp`                                                               |
| Compiler | rustc 1.100.1, release build                                                              |
| Command  | `cargo run --release --bin vathidb-bench -- --records 10000`                              |
| Workload | 10,000 plain records and 10,000 documents per size, minimum Argon2id for the storage runs |

Times are microseconds unless marked; p50, p95 and p99 are per operation.

## Cryptography

| Operation                    | Size (bytes) | p50     | p95     | p99     | Per second |
| ---------------------------- | ------------ | ------- | ------- | ------- | ---------- |
| Encrypt, AES-256-GCM         | 1,024        | 1.2     | 1.2     | 1.3     | 821,760    |
| Encrypt, two layers          | 1,024        | 4.2     | 4.3     | 5.0     | 234,252    |
| Decrypt, two layers          | 1,024        | 3.8     | 3.9     | 4.3     | 255,870    |
| Encrypt, two layers          | 16,384       | 25.6    | 30.0    | 44.8    | 37,811     |
| Record subkey (HKDF)         | 32           | 0.3     | 0.3     | 0.4     | 2,995,707  |
| Sign, Ed25519                | 64           | 12.8    | 14.1    | 30.4    | 75,158     |
| Verify, Ed25519              | 64           | 38.8    | 54.8    | 59.1    | 24,659     |
| Sign, ML-DSA-65              | 3,309        | 1,801   | 1,912   | 2,029   | 552        |
| Verify, ML-DSA-65            | 3,309        | 163     | 187     | 233     | 5,891      |
| Sign, SLH-DSA-SHA2-128s      | 7,856        | 153,564 | 157,347 | 157,347 | 6.5        |
| Verify, SLH-DSA-SHA2-128s    | 7,856        | 152     | 170     | 172     | 6,428      |
| Sign, ML-DSA-87 \*           | 4,627        | 731     | 2,038   | 3,011   | 1,020      |
| Verify, ML-DSA-87 \*         | 4,627        | 243     | 262     | 275     | 4,033      |
| Sign, SLH-DSA-SHA2-256s \*   | 29,792       | 301,031 | 301,488 | 301,488 | 3.3        |
| Verify, SLH-DSA-SHA2-256s \* | 29,792       | 415     | 422     | 426     | 2,425      |
| Argon2id, default (256 MiB)  | 32           | 624,984 | 624,984 | 624,984 | 1.6        |

\* The high level, the default for a new database's owner, measured on 26 December 2026 on the same kind of VM; that run gave ML-DSA-65 signing 749 µs at p50, so compare these rows with each other rather than with the older ones.

The second layer adds about 3 µs per 1 KiB record. Signing with ML-DSA is most of the cost of a write.

## Storage

| Operation                        | Record size | p50    | p95   | p99   | Per second |
| -------------------------------- | ----------- | ------ | ----- | ----- | ---------- |
| Put, with fsync                  | 100         | 1,311  | 3,194 | 4,724 | 613        |
| Get                              | 100         | 8.1    | 9.7   | 22.6  | 118,511    |
| Document insert                  | 100         | 1,416  | 3,391 | 4,881 | 538        |
| Key scan, 10,000 keys            | 100         | 1,111  | 1,349 | 1,349 | 821        |
| Put, with fsync                  | 1,024       | 1,489  | 3,458 | 5,047 | 550        |
| Get                              | 1,024       | 29.2   | 33.5  | 47.6  | 33,331     |
| Document insert                  | 1,024       | 1,296  | 2,931 | 4,191 | 575        |
| Open 20,000 entries, checkpoint  | 1,024       | 0.88 s |       |       |            |
| Open 20,000 entries, full verify | 1,024       | 6.85 s |       |       |            |

- A file of 10,000 records and 10,000 documents of 1 KiB is 230 MB, about 11.5 KB per entry: the two signatures (3.4 KB), hex encoding and JSON roughly double the size. Format version 8 stores entries in binary (below).
- Open with a checkpoint skips verifying the 20,000 entries it covers and is about 8 times faster than a full verify. Peak memory for the whole run was 705 MiB.
- Writes are bound by fsync and ML-DSA signing. Batches (`Store::batch`) share one fsync and commit across many records.

## Post-quantum cost

Measured 2026-12-20 on the same machine with `cargo run --release --example pq_cost`: 1,000 records of 100 bytes, written three ways. Each figure is the range of two runs.

| Write pattern                       | Records per second | File bytes per record |
| ----------------------------------- | ------------------ | --------------------- |
| One record per commit               | 541 to 708         | 5,292                 |
| Batches of 100, every record signed | 814 to 887         | 5,207                 |
| Batches of 100, one seal per batch  | 8,227 to 11,455    | 623                   |

- File sizes are from a later run of the same command, with binary entries and ML-DSA-87, the default for new databases.
- A seal is one ML-DSA signature over a whole batch, so the post-quantum cost per record is about 18 µs (1.8 ms / 100), close to one Ed25519 signature (13 µs).
- Seals make batched writes 10 to 13 times faster and files about 8 times smaller than signing every record, with every record still covered by a post-quantum signature.
- `strict_signing(true)` gives every record its own signatures, so each one stands alone as evidence, at the cost shown in the second row.

## Queries

Measured 2026-12-16 on the same machine, with the same command: after the storage runs above, the benchmark adds 10,000 JSON documents in one batch, with `age` from 0 to 99, and finds those with `age` equal to 42 (100 documents).

| Query                   | p50    | p95    | Per second |
| ----------------------- | ------ | ------ | ---------- |
| `age = 42`, full scan   | 96,382 | 99,145 | 10         |
| `age = 42`, field index | 940    | 1,005  | 848        |

- The full scan decrypts and parses all 10,000 documents; the index reads only the 100 that match, about 100 times faster. Most of the indexed time is decrypting those 100, at about 8 µs each (see Get above).
- With these documents added, open covers 30,000 entries: 1.10 s with a checkpoint and 10.7 s with a full verify for 100-byte records.

## At scale

Measured 2026-12-18 on the same machine, release build, with format version 8 (binary entries), batch seals and AES-256-GCM-SIV.

### Authenticated B+ tree

Command: `cargo run --release --bin vathidb-bench -- --records N --only btree`. Keys are 8 bytes, order 64. The tree is built in memory, written to a page file, and dropped; lookups and proofs then read the page file, checking each node's hash on the way down.

| Keys       | Page file | Get, p50 | Get, p99 | Prove + verify, p50 | Proof size | Write page file | Peak memory |
| ---------- | --------- | -------- | -------- | ------------------- | ---------- | --------------- | ----------- |
| 1,000,000  | 21 MB     | 13.7     | 28.2     | 21.9                | 5.8 KB     | 0.07 s          | 107 MiB     |
| 10,000,000 | 216 MB    | 17.2     | 33.6     | 28.1                | 7.6 KB     | 0.99 s          | 1.0 GiB     |

- Ten times the keys add one level to the tree, about 3.5 µs to a lookup and 6 µs to a proof. A point proof (value or absence) grows by about one node per level.
- Peak memory is the in-memory tree before it is written; reading the page file needs one node per level.

### Store

Command: `cargo run --release --bin vathidb-bench -- --records 100000 --batch 1000 --only storage`: 100,000 records and 100,000 documents per size, written 1,000 per commit.

| Operation                          | Record size | p50    | p95   | Per second |
| ---------------------------------- | ----------- | ------ | ----- | ---------- |
| Put, batches of 1,000, per record  | 100         | 110.6  | 151.0 | 8,572      |
| Get                                | 100         | 7.6    | 8.2   | 128,197    |
| Document insert, batches of 1,000  | 100         | 275.1  | 364.7 | 3,682      |
| Put, batches of 1,000, per record  | 1,024       | 249.9  | 420.4 | 3,662      |
| Get                                | 1,024       | 29.2   | 34.5  | 33,187     |
| Document insert, batches of 1,000  | 1,024       | 650.0  | 877.8 | 1,520      |
| `age = 42` of 100,000, full scan   | —           | 1.19 s |       |            |
| `age = 42` of 100,000, field index | —           | 9.6 ms |       | 71         |
| Open 300,000 entries, checkpoint   | 1,024       | 3.41 s |       |            |
| Open 300,000 entries, full verify  | 1,024       | 25.3 s |       |            |

- Batches write 6 to 14 times as many records per second as single puts (613 and 550 per second above), since one fsync and one ML-DSA seal per author cover the whole batch.
- Files are 574 bytes per entry for 100-byte records and 1,769 bytes for 1 KiB records, down from about 11.5 KB per 1 KiB entry before binary entries and batch seals.
- Peak memory was 2.2 GiB in this run. Records have since become lean in memory: once checked, a record keeps only its hash and position and is read from disk when needed, and a later run of 20,000 records in batches of 1,000 peaked at 251 MiB.

### Cryptography

Unchanged from the baseline within noise: ML-DSA-65 signs in 1.80 ms and verifies in 164 µs, Ed25519 signs in 12.7 µs and verifies in 38.4 µs, and two-layer encryption of 1 KiB takes 4.3 µs.
