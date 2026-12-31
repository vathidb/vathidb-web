# Contributing to vathidb-web

Thanks for helping! This guide explains how changes get from an idea to `develop`, and from there to `main`.

## Branches

- **`develop`** is where all work lands. Every pull request targets `develop`.
- **`main`** holds the live site. When a release is ready, a maintainer opens a pull request from
  `develop` into `main`.

Never open a pull request straight into `main`, and never push to either branch directly.

## Workflow

1. **Open an issue first** for anything bigger than a typo, so the approach can be agreed on.
2. **Fork and branch** from `develop`:
   `feat/<short-name>`, `fix/<short-name>`, `docs/<short-name>`, `chore/<short-name>`
3. **Make small, focused commits** using [Conventional Commits](https://www.conventionalcommits.org/).
4. **Run the checks locally** before pushing: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
5. **Open a pull request into `develop`** and fill in the template. Add screenshots for visual changes,
   on desktop and mobile.
6. **Review:** the maintainer reviews every pull request, and CI must be green.
7. **Merge:** maintainers squash-merge into `develop`. Release pull requests from `develop` into
   `main` use a merge commit, so the two branches keep the same history.

## Code standards

- No file over 300 lines; split components into small, reusable pieces.
- One-line comments, only where the code needs explaining.
- Icons come from `react-icons`, imported from its subpaths.
- Use the colours and type in `app/(home-2)/tokens.css`; don't add new ones without a design discussion.

## License

By contributing, you agree that your work is licensed under the project's MIT OR Apache-2.0 terms.
