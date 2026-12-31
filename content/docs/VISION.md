# Vision

## Goal

A database where:

1. **A stolen file can't be read without its keys**: everything is encrypted before it touches
   disk, so its safety rests on the password, recovery key or key file.
2. **History can't be rewritten unnoticed without the keys**: every record is hash-linked to the
   one before it and every commit is authenticated.
3. **Every write is provable**: every record is signed by its author.

## Principles

- **Never invent crypto.** Use standardized algorithms only, and say which libraries have been audited.
- **Keys never live with data.** Losing the database must not mean losing the keys.
- **Fail closed.** If verification fails, refuse to read. Never return unverified data.
- **Simple over clever.** A small codebase is easier to audit.
- **Rust** for memory safety (no buffer overflows or use-after-free bugs) and speed.

## Non-goals

- Distributed consensus or a blockchain network
- Competing on raw throughput with mature general-purpose databases

## Honest limits

No system is unbreakable. The math can be effectively perfect, but bugs, stolen devices,
phishing and lost passwords remain risks. If the user loses the key, the data is gone for good.
