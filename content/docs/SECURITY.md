# Security Policy

## Supported versions

| Version                  | Supported |
| ------------------------ | --------- |
| 0.9.x (latest on `main`) | ✅        |
| `develop` (unreleased)   | ✅        |
| Older than 0.9           | ❌        |

vathidb is pre-1.0 and **not yet audited**. Do not use it for real secrets.

## Reporting a vulnerability

**Do not open a public issue, PR or discussion for a security problem.**

Report it privately through GitHub:
**Security → Advisories → Report a vulnerability** on this repository, or open
[a private report](https://github.com/vathidb/vathidb-rust/security/advisories/new) directly.
Only the maintainers can see it, and you can talk with them there until it is fixed.

Or email **[security@vathidb.com](mailto:security@vathidb.com)**. We reply from that address and
move the report into a private advisory.

### Please do

- Give us reasonable time to fix the issue before you disclose it.
- Test only against your own data and your own installations.

### Please don't

- Access, change or delete data that isn't yours.
- Run denial-of-service tests against anyone else's systems.

Please include:

- A description of the issue and its impact
- Steps or code to reproduce it
- Affected version or commit
- Any suggested fix

## What happens next

| Step                                  | Target time         |
| ------------------------------------- | ------------------- |
| Acknowledge your report               | 3 business days     |
| Initial assessment and severity       | 7 days              |
| Fix or mitigation for critical issues | 30 days             |
| Public advisory and credit            | After the fix ships |

We follow **coordinated disclosure**: please give us time to fix the issue before you share it publicly.
We will credit you in the advisory unless you ask us not to.

## Safe harbor

We will not take legal action against research done in good faith under this policy: you test only
databases you own or have permission to test, you do not read, change or delete other people's data,
and you report what you find privately and give us time to fix it.

## Security model

vathidb treats the database file, its neighbour files and anything read from the network as
untrusted input. The password, recovery key, key file and signing keys are the trusted secrets.

### In scope

- Reading records without the password, recovery key or key file
- Changing, adding, removing or reordering records without detection, including rollback to an
  older copy that the anchor or a witness should refuse
- Forging a signature, or getting a record accepted from a signer who isn't allowed to write it
- Key or plaintext leaks, and other cryptographic misuse
- Memory-safety bugs, crashes or hangs from a crafted file, record, query or witness message
- Vulnerable dependencies

### Not in scope

- Attacks that need an already-compromised machine or full control of the process memory
- Weak user passwords
- Bugs in dependencies that are already tracked upstream
- Issues listed under "6. Stated limitations" and "7. Out of scope" in
  [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md)

## Disclosure

We fix in private, release a patched version, then publish a GitHub Security Advisory and request a
CVE where it applies. We also file the advisory with the RustSec advisory database. Reporters are
credited unless they ask not to be.

## Security practices in this project

- Only standardized, reviewed algorithms (see [docs/CRYPTOGRAPHY.md](docs/CRYPTOGRAPHY.md)); no algorithms of our own. HMAC-SHA256 and HKDF-SHA256 are written from their RFCs and checked against the RFC test vectors; everything else comes from published libraries. Of those, `ml-dsa`, `slh-dsa` and `aes-gcm-siv` have had no independent audit, and vathidb itself has had none
- `unsafe` Rust is forbidden in the library (`#![forbid(unsafe_code)]`)
- Dependencies are listed with a reason each in [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md), checked by `cargo audit` and `cargo deny` in CI, and updated by Dependabot
- One maintainer reviews every change, with every automatic check required to pass; there is no second reviewer yet
- Releases are reproducible: `scripts/reproduce.sh` builds the CLI twice and fails unless both binaries match (releases use Rust 1.100.1, named in each release's `RUSTC_VERSION`; rebuild with `cargo +1.100.1`); each release carries the binary's SHA-256, a CycloneDX SBOM and signed build provenance (`gh attestation verify <file> --repo vathidb/vathidb-rust`)
- Kani proves the padding rules for every input within its bounds (`cargo kani --lib`), and weekly mutation testing (`cargo mutants`) checks that the tests catch changes to the code that decides what is trusted
- Fuzzing: `cargo fuzz` targets in `fuzz/` cover file opening, record and entry decoding, signature
  verification (classical and post-quantum), SQL parsing, the index and the witness wire format
