// A docs page is a list of blocks. In text, `backticks` become code, **stars** bold and [label](href) a link.
export type Block =
  | { h: string; level?: 2 | 3 | 4 }
  | { p: string }
  | { list: string[]; ordered?: boolean }
  | { code: string; lang?: string }
  | { table: string[][] };

type Page = { slug: string; group: string; title: string; description: string };

// Written here as blocks, or rendered from a markdown file copied from the Rust repo.
export type DocPage = Page & ({ blocks: Block[] } | { file: string });
