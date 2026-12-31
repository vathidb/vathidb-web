# Contributing to vathidb

Thanks for helping! This guide explains how changes get from an idea to `develop`, and from there to `main`.

## Ground rules

- Be respectful; see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- **Security issues go through [SECURITY.md](SECURITY.md)**, never public issues.
- Questions and ideas go in [Discussions](https://github.com/vathidb/vathidb-rust/discussions).
- **Never implement your own cryptographic algorithm.** Use the libraries listed in
  [docs/CRYPTOGRAPHY.md](docs/CRYPTOGRAPHY.md). New primitives need a design discussion first.

## Branches

- **`develop`** is the default branch and where all work lands. Every pull request targets `develop`.
- **`main`** holds released code only. When a release is ready, a maintainer opens a pull request
  from `develop` into `main`; version tags (`v*`) are made on `main`.

Never open a pull request straight into `main`, and never push to either branch directly.

## Workflow

1. **Open an issue first** for anything bigger than a typo, so the approach can be agreed on.
2. **Fork and branch** from `develop`:
   `feat/<short-name>`, `fix/<short-name>`, `docs/<short-name>`, `chore/<short-name>`
3. **Make small, focused commits** using [Conventional Commits](https://www.conventionalcommits.org/):
   ```
   feat(store): add signed head hash
   fix(crypto): reject short ciphertexts
   docs: explain Argon2 parameters
   ```
4. **Run the checks locally** before pushing. One script runs everything CI runs:
   ```sh
   scripts/check.sh           # formatting, lint, tests, dependency audit, licences, Prettier, fuzz build
   scripts/install-hooks.sh   # optional: run check.sh automatically before every git push
   scripts/test-shard.sh slow # one CI test shard: unit, sim, qa_cli, slow, rest-1, rest-2
   ```
   Fix formatting with `cargo fmt --all` and `npm run format`. The audit step needs
   [`cargo-audit`](https://crates.io/crates/cargo-audit) and the licence step
   [`cargo-deny`](https://crates.io/crates/cargo-deny); the fuzz build needs nightly Rust and `cargo-fuzz`.
5. **Open a pull request into `develop`** and fill in the template.
6. **Review:** the maintainer reviews every pull request, and CI must be green. There is no
   second reviewer yet, so changes to `src/crypto/`, `src/signing/`, `src/chain.rs`,
   `src/store/slots.rs` or `src/store/epochs.rs` get extra tests rather than a second approval.
7. **Merge:** maintainers squash-merge into `develop`, so the PR title becomes the commit message;
   write it as one clear sentence.
   Release pull requests from `develop` into `main` use a merge commit, so the two branches keep
   the same history.

## Testing

| What                            | Command                                        | Where it runs                             |
| ------------------------------- | ---------------------------------------------- | ----------------------------------------- |
| Unit, integration and CLI tests | `cargo test`                                   | Every PR (Backend workflow)               |
| Property tests (random inputs)  | `cargo test --test properties`                 | Every PR, as part of `cargo test`         |
| Benchmarks                      | `cargo bench`                                  | Locally; CI only checks that they compile |
| Fuzzing                         | `cd fuzz && cargo +nightly fuzz run open_file` | Weekly and on demand                      |

Fuzz targets: `open_file`, `parse_record`, `verify_signature`, `decode_hex`, `entry_codec`, `key_order`, `btree_ops`, `query_sql`, `pq_verify`, `slh_verify`, `witness_wire`. They need nightly Rust and [`cargo-fuzz`](https://github.com/rust-fuzz/cargo-fuzz). A crash input lands in `fuzz/artifacts/`; turn it into a regular test before fixing the bug.

## Code standards

- Rust stable, 2024 edition; formatted with `rustfmt` (see `rustfmt.toml`)
- Markdown, YAML and JSON formatted with Prettier (see `.prettierrc.json`); CI fails if not formatted
- Editor settings in `.editorconfig`
- No `unwrap()` in library code (clippy refuses it); return `VathiDbError` for anything that comes from input, files or the system. `expect("why")` only for an invariant the code itself guarantees, saying why it holds
- No `unsafe`: enforced by `#![forbid(unsafe_code)]`
- Every bug fix comes with a test that fails without the fix
- Secrets are zeroized after use and never logged or printed
- Every public item has a one-line doc comment: enforced by `#![warn(missing_docs)]` + clippy `-D warnings`
- Secrets are never `pub`; key fields are `pub(crate)` at most, and no API returns secret key bytes
- Security-critical values (HKDF labels, lengths, format version) are named constants
- No duplicated logic; shared helpers live in one place (e.g. `encoding.rs`)
- Bad input fails loudly with a clear error and a non-zero exit code, never a silent default
- Comments are short one-liners; use multi-line comments only when necessary
- No file over 300 lines; split code into small, reusable functions and modules

## Docs

Update `docs/` when you change behaviour, formats or the threat model, and add an entry
to [CHANGELOG.md](CHANGELOG.md) under **Unreleased**.

## License

By contributing, you agree that your contributions are dual licensed under
[MIT](LICENSE-MIT) and [Apache-2.0](LICENSE-APACHE), the same as the project.
