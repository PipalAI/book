# Repository guidelines

This repository is The Pipal Book, an illustrated guide to Pipal's architecture, built with Astro, MDX and Svelte 5.

Read [AUTHORING.md](AUTHORING.md) before writing or changing a chapter or a component. It defines the voice, the rules of evidence, the anatomy of a chapter and every component a chapter may use.

- The book describes Pipal at the revision in `src/data/book.ts`. `.source/` holds a read-only snapshot of that revision. Verify claims there, not in a live checkout.
- Colours, type and spacing come from `src/styles/tokens.css`. Do not hard-code them.
- Run `pnpm build` and `pnpm check` before you report work as done. A quoted excerpt that does not match the snapshot fails the build.
- Do not add dependencies without asking.

Coding agents may create a Git commit only when the user explicitly asks for one.

## Commit messages

Start each commit message with a lowercase type and an optional scope in parentheses. Follow it with a colon, a space, and a short imperative subject, as in `docs(trunk): explain the admission queue` or `feat(figures): add the stream player`.
