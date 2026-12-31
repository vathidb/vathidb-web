# Dependencies

Every library vathidb ships with, why it is needed, and who maintains it. Each one is
checked by `cargo audit` (known vulnerabilities) and `cargo deny` (licences, sources and
banned crates) on every change. A new dependency needs a reason in this table.

| Crate                 | Why                                                     | Maintained by      |
| --------------------- | ------------------------------------------------------- | ------------------ |
| `aes-gcm`             | AES-256-GCM, inner layer of older records               | RustCrypto         |
| `aes-gcm-siv`         | AES-256-GCM-SIV, inner layer of new records             | RustCrypto         |
| `chacha20poly1305`    | XChaCha20-Poly1305, outer layer of every record         | RustCrypto         |
| `argon2`              | Argon2id, password to key                               | RustCrypto         |
| `sha2`                | SHA-256 for the hash chain, Merkle tree, HMAC and HKDF  | RustCrypto         |
| `ed25519-dalek`       | Ed25519 signatures                                      | dalek-cryptography |
| `ml-dsa`              | ML-DSA-65 and ML-DSA-87 post-quantum signatures         | RustCrypto         |
| `slh-dsa`             | SLH-DSA hash-based signatures                           | RustCrypto         |
| `ml-kem`              | ML-KEM-1024 key encapsulation, for member keys          | RustCrypto         |
| `getrandom`           | The operating system's secure random generator          | rust-random        |
| `zeroize`             | Wipes keys and plaintext from memory                    | RustCrypto         |
| `region`              | Locks key pages in memory so they never reach swap      | community          |
| `zxcvbn`              | Password strength estimate, without its builder feature | community          |
| `lz4_flex`            | Optional LZ4 compression, safe-code build only          | community          |
| `serde`, `serde_json` | Log entries of older formats, documents and queries     | serde-rs           |
| `hex`                 | Hex text of keys, hashes and signatures                 | community          |
| `rpassword`           | Password prompt in the CLI, without echo                | community          |
| `rlimit`              | Turns off core dumps in the CLI (Unix)                  | community          |

HMAC-SHA256, HKDF-SHA256 and CRC-32 are written in this repository from their RFCs and
checked against the published test vectors, instead of adding three more crates.

## Review

- **22 December 2026:** 134 crates in the build graph cut to 113. The library reads the
  system random generator through `getrandom` instead of `rand` (which brought a second
  random generator and a proc-macro crate), `zxcvbn` is built without its builder feature,
  and the RustCrypto crates moved to one generation, so each of `digest`, `sha2`, `cipher`
  and `rand_core` is built once instead of twice.
- **25 December 2026:** `ml-kem` added for member keys. It is from the same family as `ml-dsa`
  and shares its lattice code, so it adds only `kem` and `sha3` to the build graph.
