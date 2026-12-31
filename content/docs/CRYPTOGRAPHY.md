# Cryptography

Every primitive here is standardized and widely reviewed.

## Format name

Every key derivation label for the database's keys, signature context, header tag, anchor tag, document marker and the file's first bytes start with `vathidb`. Some labels are fixed strings shared by every file: the encryption layer labels (`vathidb v1 layer aes-256-gcm`, `vathidb v1 layer aes-256-gcm-siv`, `vathidb v1 layer xchacha20-poly1305`), the SLH-DSA seed labels (`slh-dsa seeds`, `slh-dsa public seed`, and their `slh-dsa-256s` forms), and the contexts `vathidb renewal v1`, `vathidb index v1`, `vathidb access log v1`, `vathidb key file v1` and the two key service labels. The name is stored in the `init` entry and changing it breaks every commit tag.

## 1. Encryption: AES-256-GCM-SIV inside XChaCha20-Poly1305

- **Two layers**: records and key slots are encrypted with an AES-256 AEAD (GCM-SIV from version 8, GCM before), then that output with XChaCha20-Poly1305 (192-bit random nonce). Each layer has its own HKDF subkey, so reading the data needs both ciphers broken. One is a block cipher and the other a stream cipher, so one attack is unlikely to break both. Records and slots carry a `cipher` label, which is signed or authenticated, so it can't be removed to downgrade them.
- **Nonce-misuse resistance** (format version 8 on): new data uses AES-256-GCM-SIV (RFC 8452) as the inner layer, label `aes-256-gcm-siv+xchacha20-poly1305`, with its own HKDF subkey. If the random generator ever repeated a 96-bit nonce under one key, plain GCM would leak the XOR of the two plaintexts and allow forgeries; GCM-SIV reveals only whether the two plaintexts were equal. Data written with the older `aes-256-gcm+xchacha20-poly1305` label still opens.
- **Compression** (optional, `OpenOptions::compress`): a record is compressed with LZ4 before padding and encryption, and its label gains an `lz4+` prefix, which is signed. It is off by default: the padded size step then depends on how well the data compresses, which can hint at its contents when an attacker also chooses part of it. A stated size LZ4 could never reach is refused before anything is allocated.

- **Key size:** 256 bits → 2²⁵⁶ ≈ 10⁷⁷ possible keys. Brute force is not physically feasible.
- **GCM mode** adds an authentication tag. Changing even one bit of ciphertext makes decryption fail.
- **Nonce:** 96-bit random value per record. A nonce must never repeat under the same key.
- **Padding**: plaintext is padded (ISO/IEC 7816-4) to a power of two from 256 bytes to 64 KiB, then to a multiple of 64 KiB, so the file shows only a record's size step, not its size.
- **Per-record keys**: each record is encrypted with its own key, HKDF-SHA256 of the encryption key with the record's database and id, so a random nonce repeats under one key only if the same id is written again (a retried append, or a write after `repair`), which random 96- and 192-bit nonces and AES-GCM-SIV inside make harmless.
- **Associated data**: each record's ciphertext is bound to its database and position (`vathidb record v2|db=<salt>|id=<id>`), so it fails to decrypt anywhere else.

## 2. Key slots

- A new database's root secret is 256 random bits from the OS. It never depends on the password.
- Each key slot holds the root secret encrypted with both layers (AES-256-GCM alone before version 6; the slot that was used to unlock is rewrapped on the next write). A password slot's key is Argon2id of the password with the slot's own salt; a recovery slot's key is HKDF-SHA256 of the 256-bit recovery key; a password-and-key-file slot's key is HKDF-SHA256 of the Argon2id output and the key file's 256 random bits together, so it can't be found without both. A key service (`KeyFile::from_service`) replaces the file: a hardware token, HSM or key server answers the challenge SHA-256(`vathidb key service challenge v1`, database salt) with a keyed function of it, and the key is HMAC-SHA256 under that answer of `vathidb key service key v1` and the challenge, so each database gets its own.
- A recovery key can be split into shares with Shamir secret sharing over GF(2^8) (the AES field, constant-time multiply): each byte is the constant term of a random polynomial of degree `k-1`, each share is its value at a distinct nonzero point, and any `k` shares give the key back by Lagrange interpolation at zero. Fewer than `k` shares say nothing about it. Shares carry a random set id, so shares from different splits are refused.
- Changing the password replaces one slot; the data is never re-encrypted.
- **Key epochs:** `rotate_keys` starts a new random root secret for records written from then on. The previous root is stored encrypted with keys from the new one, so older records stay readable, while the old root reads nothing newer.
- Weak passwords are refused when a database is created or its password changed: at least 12 characters and a zxcvbn score of 3 or 4.

## 3. Password → key: Argon2id

- Turns a human password into a 256-bit key.
- **Memory-hard:** each guess costs a lot of RAM and time, which makes GPU and ASIC cracking expensive.
- A random 16-byte **salt** per database stops precomputed (rainbow-table) attacks.
- **Configurable per database** with `Store::options().kdf(...)`. Default for new databases: 256 MiB memory, 3 passes, 4 lanes (in line with RFC 9106), about 13 times the memory of the minimum.
- Settings below the OWASP minimum (19 MiB, 2 passes, 1 lane) are refused, so no database can be created or opened weaker than that.
- The CLI refuses weak passwords for new databases: at least 12 characters and a zxcvbn score of 3 or 4, which catches common passwords, words, dates and keyboard patterns.
- Upper limits (2 GiB, 16 passes, 16 lanes, and at most 4 GiB of memory times passes) are checked before any work, so a malicious file can't make `open` exhaust memory or run for minutes per slot.
- The settings are covered by the header tag. Lowering them in the file also changes the derived keys, so the tag check fails.

### FIPS profile (optional)

For deployments that must use FIPS-approved algorithms only, `Store::options().fips()` creates a database that uses:

- **PBKDF2-HMAC-SHA256** (NIST SP 800-132), 600,000 rounds by default and at most 10,000,000, instead of Argon2id. It is stored in the same KDF fields, with memory and lanes both 0. PBKDF2 is not memory-hard, so each password guess is far cheaper for an attacker with GPUs than under Argon2id. Use a long, random password or a recovery key.
- **AES-256-GCM inside AES-256-GCM** (cipher label `aes-256-gcm+aes-256-gcm`), each layer with its own HKDF subkey and random 96-bit nonce, for records, key slots, the subject keyring, checkpoints and sealed epoch roots. The access log and witness connections already use AES-256-GCM.
- The signatures (Ed25519, FIPS 186-5; ML-DSA, FIPS 204; SLH-DSA, FIPS 205), ML-KEM (FIPS 203), SHA-256, HMAC and HKDF are the same in both profiles. HKDF is approved for deriving keys from a shared secret (NIST SP 800-56C Rev. 2, which names RFC 5869); for subkeys of a stored key a validation lab may judge it against SP 800-108 instead.

A database keeps the profile it was created with. Earlier versions refuse a FIPS database because they reject its KDF settings. This profile uses approved algorithms; FIPS 140-3 validation also needs a validated cryptographic module, which this library does not claim to be.

## 4. Signatures: Ed25519 + ML-DSA, optionally + SLH-DSA

- **Ed25519** (RFC 8032): elliptic-curve signatures over Curve25519, secure against classical computers. Easy: private key → public key → signature. Infeasible: public key → private key (the elliptic curve discrete logarithm problem).
- **ML-DSA** (NIST FIPS 204; ML-DSA-87, category 5, for a new database's owner, ML-DSA-65, category 3, at the standard level): lattice-based post-quantum signatures, designed to resist forgery by an attacker with a quantum computer. Only the signatures are post-quantum; see the threat model for what that does and does not cover. Keys are generated deterministically from a 32-byte seed (FIPS 204, Algorithm 6); signing is hedged (FIPS 204's default: 32 fresh random bytes per signature, so a fault while signing can't leak the key) with the context string `vathidb record v1`, and each signature is verified before it is used. Any record whose author had no ML-DSA key, as in files from older format versions, is refused by every database whose first record was post-quantum signed (every database made since hybrid signing); `OpenOptions::require_post_quantum` turns this on or off for any database, and `Store::requires_post_quantum` reports it.
- **SLH-DSA** (NIST FIPS 205, optional, format version 7 on; SLH-DSA-SHA2-256s at the high level, SLH-DSA-SHA2-128s at the standard level): hash-based signatures whose security rests only on SHA-256, with no number-theory or lattice assumption. Turned on per signer (`enable_slh`, CLI `enable-slh`); from then on that signer's records carry a third signature and all three must verify. A forger then has to break elliptic curves, lattices and SHA-256 together. Keys come from the signer's seed through HKDF; signing is randomized (fresh random bytes per signature: 16 at the standard level, 32 at the high level) with the context `vathidb record v1`, and each signature is verified before it is used. At the standard level the public key is 32 bytes and a signature 7,856 bytes; signing takes about 150 ms there and about 300 ms at the high level, so it is opt-in.
- **Levels** (`signing::Level`): `Standard` is ML-DSA-65 and SLH-DSA-SHA2-128s; `High` is ML-DSA-87 and SLH-DSA-SHA2-256s (NIST category 5; public keys 2,592 and 64 bytes, signatures 4,627 and 29,792 bytes). `Store::upgrade_signer` moves a signer to stronger keys from its next record on, derived from the same seed, so its ID stays the same. The log holds the signer's proof that it holds both ML-DSA keys: both sign the move. For a signer whose secret the owner doesn't hold, the signer makes the proof (`KeyRaise::by`) and the owner registers it with `Store::trust_raised`; `trust` alone never raises a key, so a password holder can't give a signer an ML-DSA key of his own. A key's length names its algorithm, and a signer's level can only go up: a log that lowers it is refused. `OpenOptions::min_level` refuses writes by weaker signers. New databases start at `High` (`OpenOptions::level` picks another level for a new database); older ones keep the level they registered and still open, and the signed access log keeps the level of the owner's first key.
- **Both must verify.** A forger has to break both algorithms, so records stay protected if either one is broken.
- **Domain separation**: every algorithm signs `vathidb record v2|db=<salt>|cipher=<cipher>|time=<ms>|<id>|<prev_hash>|<ciphertext>|<author>`, so a signature is only valid as a record of this one database, never as any other message. The `cipher=` field is present from format version 6 on (`aes-256-gcm+xchacha20-poly1305`); the `time=` field is present on records with a signed time. All fields are the hex text stored in the file.
- **Strict Ed25519 verification** (`verify_strict`) also rejects weak, small-order keys and malleable signatures.
- Sizes: Ed25519 public key 32 bytes and signature 64 bytes; ML-DSA-87 public key 2,592 bytes and signature 4,627 bytes (ML-DSA-65: 1,952 and 3,309). Public keys are stored once per signer, signatures once per record; inside a batch, the post-quantum signatures are made once per author as a seal over the hash of the batch's last record (context `vathidb seal v1`), unless strict signing is on.

## 5. Integrity: SHA-256 hash chain

```
hash(n) = SHA-256(signed message ‖ signature ‖ "|pq|" ‖ ML-DSA signature ‖ "|slh|" ‖ SLH-DSA signature)
```

- The signatures are hashed as the hex text stored in the file. The `|pq|` part is present only when the record has an ML-DSA signature, and the `|slh|` part only when it has an SLH-DSA signature.

- Each record stores `prev_hash`, the hash of the record before it. Record 0 points to 32 zero bytes (genesis).
- Edit any old record → its hash changes → every later link breaks → tampering detected.

## 6. Key splitting: HKDF-SHA256

- HKDF expands the 256-bit root secret, salted with the database's salt, into independent keys, one per purpose (`Keys::from_root`).
- Labels from the root secret: `vathidb v1 encryption`, `vathidb v1 header mac`, `vathidb v1 owner signing key`, `vathidb v1 anchor mac`. Split further from the encryption key: `vathidb v1 checkpoint`, `vathidb v1 access log`, `vathidb v1 subject keyring` and `vathidb v1 subject record`. Slot keys use `vathidb v1 password and key file slot`, `vathidb v1 recovery slot` and `vathidb v1 member slot`.
- Reusing one key for two jobs can let a weakness in one use leak into the other. Two keys still have two jobs, with domain-separated messages and no known attack: the access log key encrypts log details with AES-256-GCM and is also the HMAC key for the `.checked` and `.epoch` marks, and the anchor key is the anchor's HMAC key and also derives the anchor owner's Ed25519 seed. Splitting them would change every existing mark and every enrolled witness's owner key.

## 7. Header authentication: HMAC-SHA256

```
HMAC(K, m) = SHA-256((K ⊕ opad) ‖ SHA-256((K ⊕ ipad) ‖ m))
```

- Only someone with the password-derived key can produce a valid tag.
- Covers the trusted signers, record count and head hash, so nobody can add a signer or drop records.
- The entries it covers are authenticated, not encrypted: signer keys, key slot settings and the collection names in grants can be read by anyone who can read the file. Records and documents are encrypted (section 1).
- Plain `SHA-256(key ‖ message)` is not used: it allows length-extension attacks.
- Tags and root secrets are compared in constant time, so timing reveals nothing about the correct value. `cargo run --release --example timing_check` measures it with a Welch t-test: tags wrong in the first byte and in the last byte must fail in the same time.

## 8. Merkle tree: SHA-256 (RFC 9162 layout)

```
leaf = SHA-256(0x00 ‖ record hash)        node = SHA-256(0x01 ‖ left ‖ right)
```

- Every commit stores the root over all records; the commit's HMAC tag covers it.
- The different prefixes keep a leaf from passing as an inner node (a second-preimage trick on unprefixed trees).
- Inclusion proofs show one record is under a root; consistency proofs show a newer root only added records to an older one. Both have O(log n) hashes.

## 9. Access log: hash chain + Ed25519 + ML-DSA

`Store::audited(path)` logs each read (`get`, `get_doc`, `find`, `sql`, `search`) and admin action (`change_password`, `use_key_file`, `stop_using_key_file`, `add_recovery_key`, `rotate_keys`, `trust`, `trust_raised`, `upgrade_signer`, `add_slh_key`, `retire_signer`, `grant`, `add_member`, `remove_members`) before doing it, and refuses the action if the line can't be written. Each line holds its position, the SHA-256 of the line before, and Ed25519 and ML-DSA signatures (ML-DSA-87 in new databases, the level of the owner's first key in older ones) by the owner of the key epoch it was written in. After a key rotation, the new owner's first line is `key_epoch`; from then on lines by an earlier owner are refused, so an old password can't add to the log. What was read is encrypted with AES-256-GCM under a key split off with HKDF from that epoch's keys, bound to the line's position, so an old password can't read what is logged after a rotation either. `verify_access_log` catches a changed, removed or reordered line; a cut-off tail shows only by comparing the returned `LogHead` with a copy kept elsewhere. A last line that a crash cut short is dropped, as its action never ran. Sessions sharing one log take turns through `<log>.lock`.

## 10. Crypto-shredding: one key per data subject

`Store::put_for(subject, ..)` encrypts a record with that subject's own random 256-bit key
(XChaCha20-Poly1305 around AES-256-GCM-SIV, bound to the database and the subject) before it
goes through the normal record encryption. The keys live in `<database>.subjects`, a keyring
encrypted with a key derived from the newest key epoch's keys and sealed again on each rotation, so an old password reads nothing of it; it holds
only a salted SHA-256 of each subject's name. `Store::shred(subject)` removes the key and
rewrites the keyring, so the subject's records can never be decrypted again, while their
signatures, the hash chain and the Merkle proofs still verify. The keyring keeps a mark for
each shredded subject, so a record from before a shred reads as shredded even after the
subject gets a new key. Each new subject key and each shred bumps the keyring's generation and
appends an owner-signed record holding that generation and the keyring's SHA-256; a keyring
older than the newest such record is refused (`KeyringOutdated`), so putting back an old copy
can't revive a shredded subject. The new keyring is first written to `<database>.subjects.next`,
then its record is appended, then it replaces the old one, and the staged file is emptied; a crash
in between leaves the old keyring refused and the staged one put in place on the next read. Copies of the keyring in older backups still hold the key:
back up the keyring with the database, and expire old backups to finish a shred. A storage device can keep old blocks of a rewritten file; full-disk encryption
covers that.

## 11. Renewable proofs

`Store::renew` (CLI `vathidb renew`) signs the Merkle root over every record so far with the
owner's Ed25519 key, its registered ML-DSA key and an SLH-DSA-SHA2-256s key from the same seed,
over `vathidb renewal v1|db=<salt>|count=<n>|root=<root>|time=<ms>|slh=<SHA-256 of the key's hex text>`,
and appends it to `<database>.renewals`. `Store::renewals` and `vathidb verify` check each one
against the records. SLH-DSA rests only on SHA-256, and the hash chain and Merkle tree bind
every earlier record to the renewed root, so a renewal made while Ed25519 and ML-DSA still hold
keeps those records provable if either weakens later. This holds for a full `verify`, which binds
the SLH-DSA key to the owner; a keyless check of a renewal line does not, so it gives no
post-quantum assurance. After a key rotation, a renewal is checked
against the owner key in force for the records it covers. Renew before an algorithm is broken, and
publish the renewal's root (for example in a witnessed checkpoint) so its time is evidenced.

## 12. Completeness proofs

`Store::prove_query(collection, field, filter)` returns a `QueryProof`: a range proof over the
field index's authenticated B+ tree and the owner's Ed25519 and ML-DSA signatures over
`vathidb index v1|db=<salt>|collection=<length>:<name>|field=<length>:<path>|count=<n>|records=<Merkle root>|index=<root>`.
`QueryProof::verify` takes the record count and Merkle root the verifier trusts now (from a
signed checkpoint or a witness's cosignature) and refuses a proof made at any other state, so a
server can't replay an old proof that misses a newer match. It recomputes the range from the
filter itself, checks the signatures and the proof, and returns every matching record id; a proof that leaves out any entry in the range, or
hides part of the tree, fails. A filter on another field than the one named is refused. It
proves completeness against the owner's signed index root. Index keys hold numbers as 64-bit
floats, so a filter on a whole number of 2^53 or more can also return documents with a nearby
value: compare the documents themselves. The proof gives whole tree leaves, so it also shows
the field values and record ids of documents next to the range that don't match; share a proof
only with someone who may see that index.

## Libraries (Rust)

`aes-gcm-siv`, `aes-gcm` (older data and the access log), `chacha20poly1305`, `argon2`, `ed25519-dalek`, `ml-dsa`, `slh-dsa`, `sha2` from the RustCrypto / dalek projects. HKDF and HMAC are built on `sha2` in `src/crypto/hmac`, tested against the RFC vectors.
The operating system's random source, through `getrandom`, for all randomness. Keys, the Argon2id master key and decrypted plaintext are wiped from memory when dropped (`zeroize`); `aes-gcm`, `argon2`, `ed25519-dalek`, `ml-dsa` and `slh-dsa` zeroize their internal state too. `tests/key_wipe.rs` fails to build if any key type, ours or a dependency's, stops wiping itself.
