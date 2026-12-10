#!/usr/bin/env node
// Render GitHub's 1280 × 640 social preview from the built cover and brand tokens.
// Run pnpm build first, then node scripts/social-preview.mjs. No server is started.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { book } from '../src/data/book.ts';

const output = 'public/social-preview.png';
const cover = await readFile(join(process.env.BOOK_OUT_DIR ?? 'dist', 'index.html'), 'utf8');
const tree = cover.match(/<svg\b[^>]*class="book-tree"[\s\S]*?<\/svg>/)?.[0];
if (!tree) throw new Error('The built cover has no book-tree illustration. Run pnpm build first.');
const tokens = await readFile('src/styles/tokens.css', 'utf8');
const styles = await readFile('src/styles/book.css', 'utf8');
const fonts = await Promise.all([
  ['Fraunces Variable', 'fraunces', 'opsz'],
  ['Literata Variable', 'literata', 'wght'],
  ['Inter Variable', 'inter', 'wght']
].map(async ([name, family, axis]) => {
  const bytes = await readFile(`node_modules/@fontsource-variable/${family}/files/${family}-latin-${axis}-normal.woff2`);
  return `@font-face { font-family: '${name}'; font-style: normal; font-weight: 100 900; src: url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2'); }`;
}));
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const html = `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8">
<style>${fonts.join('\n')}\n${tokens}\n${styles}
html, body { margin: 0; width: 1280px; height: 640px; overflow: hidden; }
.social-cover {
  height: 100%; padding: var(--space-8); background: var(--paper); color: var(--ink);
  display: grid; grid-template-rows: 1fr auto; gap: var(--space-6);
}
.social-main { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); align-items: center; }
.social-copy .eyebrow { margin: 0 0 var(--space-5); color: var(--accent); font-size: var(--text-ui); }
.social-copy h1 {
  margin: 0; font: 550 var(--text-cover)/var(--leading-display) var(--font-display);
  letter-spacing: var(--tracking-display);
}
.social-copy h1 em { display: block; color: var(--accent); font-weight: 450; }
.social-subtitle {
  margin: var(--space-6) 0 0; max-width: 29rem;
  font: 400 calc(var(--text-h3) * 1.2)/1.45 var(--font-body); color: var(--ink-soft);
}
.social-art { min-width: 0; }
.social-footer {
  border-top: 1px solid var(--rule-strong); padding-top: var(--space-5);
  display: flex; align-items: center; justify-content: space-between;
  font: 500 var(--text-body)/1.2 var(--font-ui); color: var(--accent);
}
.social-footer span:last-child { font-size: var(--text-ui); letter-spacing: .04em; color: var(--ink-soft); }
</style></head><body>
<main class="social-cover">
  <div class="social-main">
    <div class="social-copy">
      <p class="eyebrow">An illustrated guide to Pipal</p>
      <h1>The Pipal <em>Book</em></h1>
      <p class="social-subtitle">${escape(book.subtitle)}</p>
    </div>
    <div class="social-art">${tree}</div>
  </div>
  <footer class="social-footer"><span>book.pipalai.org</span><span>Pi · Hono · Svelte · SQLite</span></footer>
</main></body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  await page.route('**/*', route => route.abort());
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const clipped = await page.evaluate(() => [...document.querySelectorAll('.social-copy, .social-footer, .book-tree')]
    .some(element => {
      const box = element.getBoundingClientRect();
      return box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight;
    }));
  if (clipped) throw new Error('The social preview clips its content.');
  await writeFile(output, await page.screenshot());
  console.log(output);
} finally {
  await browser.close();
}
