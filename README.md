# The Pipal Book

[![The Pipal Book: an illustrated guide, with a botanical map of Pipal's architecture.](public/social-preview.png)](https://book.pipalai.org/)

An illustrated guide to Pipal, a self-hosted AI chat workspace built with Pi, Hono, and Svelte. The tour follows the architecture in reading order. Deep dives point to the code at the pinned revision.

[Read the book](https://book.pipalai.org/) · [Browse the contents](https://book.pipalai.org/contents/) · [Pipal source](https://github.com/PipalAI/pipal)

## Run and build

Use Node.js 26 and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
```

The static site and its Pagefind index land in `dist/`. Use `pnpm preview` to serve the build locally, or `pnpm shoot / /style-guide/` to capture it with Chromium without opening a port.

To publish under a prefix, build with the public origin and path:

```sh
BOOK_SITE=https://example.com BOOK_BASE=/pipal-book/ pnpm build
```

Serve the contents of `dist/` at `/pipal-book/`, with directory indexes and `404.html` as the error page. `BOOK_OUT_DIR` can direct the output elsewhere. The site serves its fonts and search index locally.

## Repository map

| Path | Contents |
| --- | --- |
| `AUTHORING.md` | Chapter structure, prose conventions, and component reference |
| `src/data/book.ts` | Parts, chapter order, reading paths, and pinned revisions |
| `src/content/chapters/` | Chapter MDX and glossary frontmatter |
| `src/content/examples/style-guide.mdx` | The rendered reference for chapter authors |
| `src/components/mdx/` | Components available to chapter MDX |
| `src/components/interactive/` | Interactive figures |
| `src/components/book/`, `src/layouts/`, `src/pages/` | Site furniture, reading layout, and routes |
| `src/styles/` | Design tokens and book styles |
| `scripts/` | Source sync, manuscript checks, and screenshots |
| `.source/` | Local, read-only evidence for quotes and citations |

## Update the pinned revision

1. Update `pipal.commit` and its date in `src/data/book.ts`. Update the Pi version and commit if Pipal changed its pins.
2. Make sure the target commit exists in your Pipal checkout and its matching Pi packages are installed. Run `pnpm source:sync`. It uses `../pipal` by default, or the checkout named by `PIPAL_REPO`. It archives tracked files at the commit and skips the checkout’s `data/` and `config.toml`.
3. Run `pnpm build` to list mismatched excerpts before rendering the pages. Use `pnpm check:book` to also check chapter citations and structure, then update the prose and quotes against `.source/`.
4. Run `pnpm check` and rebuild. Use `pnpm check:book [files…] --strict` when every chapter should be present.

A build from a fresh clone can render without `.source/`. Sync the snapshot before editing or verifying quoted code.

## Repository artwork

`public/social-preview.png` is the README banner and GitHub social preview. It uses the book's cover illustration, fonts, and design tokens. To regenerate the 1280 × 640 PNG after changing the cover, run:

```sh
pnpm build
node scripts/social-preview.mjs
```

Upload the PNG under the repository's **Settings → General → Social preview**.
