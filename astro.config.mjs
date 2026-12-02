// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import expressiveCode from 'astro-expressive-code';

// BOOK_BASE lets the book live under a path, for example /pipal-book/ on GitHub Pages.
// BOOK_SITE is the public origin, used for canonical links.
const base = process.env.BOOK_BASE ?? '/';

export default defineConfig({
  site: process.env.BOOK_SITE,
  base,
  trailingSlash: 'always',
  outDir: process.env.BOOK_OUT_DIR ?? './dist',
  // expressiveCode must come before mdx.
  integrations: [expressiveCode(), mdx(), svelte()],
  devToolbar: { enabled: false }
});
