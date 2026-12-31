# Independent verifier

A second reader of vathidb files, written in Python from [docs/FORMAT.md](../../docs/FORMAT.md)
alone, using no vathidb code and no libraries outside Python's standard library. A bug in the
Rust reader is unlikely to repeat here, so a file both accept is checked twice.

```sh
python3 tools/verify/vathidb_verify.py my.db
```

It needs no password. It checks:

- the frame checksums and that every entry decodes in exactly one way
- the hash chain from the first record to the last
- every Ed25519 signature (RFC 8032, implemented in `ed25519.py` and checked against the RFC's
  test vectors)
- that each author is a trusted signer and not retired, against every committed retirement
- that signed times never go backwards
- that each commit's Merkle root matches the records before it
- that every record carries an ML-DSA and an SLH-DSA signature exactly when its author has
  that key, or carries neither and is covered by a seal; and that seals follow the same rule
- the rules a keyless reader can check: at least one commit and one committed key slot, one
  `init`, the Argon2id limits, well-formed slots, key lengths, a signer's later key starting no
  earlier and being stronger, key starts and epochs in order, and grant names

It can't decrypt records or check commit tags, which need the database's key, and it checks
post-quantum signatures for presence only: their math needs a FIPS 204 or FIPS 205 library.
`vathidb verify` checks all of it with the password.
