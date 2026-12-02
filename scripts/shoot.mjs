#!/usr/bin/env node
// Screenshot pages of the built book. Run `pnpm build` first.
//
//   pnpm shoot / /follow-one-message/              first screen, light and dark, desktop and phone
//   pnpm shoot /the-cast/ --full                   the whole page
//   pnpm shoot /workers/ --at "#budget"            the screen around an element
//   pnpm shoot /workers/ --theme dark --device phone --depth deep
//
//   pnpm shoot /style-guide/ --click "#startup-flow button" --wait-for ".figure-detail"
//
// Images land in shots/ as <page>.<device>.<theme>.png.
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { origin, serveDist } from './lib/dist-routes.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    theme: { type: 'string', default: 'both' }, device: { type: 'string', default: 'both' },
    depth: { type: 'string', default: 'tour' }, full: { type: 'boolean', default: false },
    at: { type: 'string' }, click: { type: 'string', multiple: true }, out: { type: 'string', default: 'shots' },
    name: { type: 'string' }, 'wait-for': { type: 'string' }, wait: { type: 'string', default: '350' }
  }
});
const pages = positionals.length ? positionals : ['/'];
const themes = values.theme === 'both' ? ['light', 'dark'] : [values.theme];
const devices = values.device === 'both' ? ['desktop', 'phone'] : [values.device];
const viewports = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  tablet: { viewport: { width: 900, height: 1100 }, deviceScaleFactor: 1 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
};
const base = (process.env.BOOK_BASE ?? '/').replace(/\/$/, '');

await mkdir(values.out, { recursive: true });
const browser = await chromium.launch();
let failed = false;
try {
  for (const device of devices) for (const theme of themes) {
    const context = await browser.newContext({ ...viewports[device], colorScheme: theme, reducedMotion: 'reduce' });
    await serveDist(context);
    await context.addInitScript(([theme, depth]) => {
      localStorage.setItem('pipal-book:theme', theme);
      localStorage.setItem('pipal-book:depth', depth);
    }, [theme, values.depth]);
    for (const path of pages) {
      const page = await context.newPage();
      const problems = [];
      page.on('pageerror', error => problems.push(`error: ${error.message}`));
      const isNotFound = path === '/404.html';
      const target = origin + base + (isNotFound ? '/__missing__/' : path);
      page.on('console', message => {
        const expected404 = isNotFound && message.location().url === target && message.text().startsWith('Failed to load resource:');
        if (message.type() === 'error' && !expected404) problems.push(`console: ${message.text()}`);
      });
      page.on('response', response => {
        if (response.status() >= 400 && !(isNotFound && response.url() === target && response.status() === 404)) {
          problems.push(`${response.status()} ${response.url()}`);
        }
      });
      const response = await page.goto(target, { waitUntil: 'load' });
      if (isNotFound && response?.status() !== 404) problems.push('Expected a 404 response.');
      await page.evaluate(() => document.fonts.ready);
      for (const selector of values.click ?? []) {
        const target = page.locator(selector).first();
        await target.scrollIntoViewIfNeeded();
        await target.and(page.locator(':not(astro-island[ssr] *)')).click();
      }
      if (values['wait-for']) await page.locator(values['wait-for']).first().waitFor({ state: 'visible' });
      if (values.at) await page.locator(values.at).first().evaluate(element => element.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(Number(values.wait));
      const slug = values.name ?? (path.replace(/^\/|\/$/g, '').replaceAll('/', '_') || 'cover');
      const file = join(values.out, `${slug}.${device}.${theme}.png`);
      await page.screenshot({ path: file, fullPage: values.full });
      console.log(file + (problems.length ? '\n  ' + problems.join('\n  ') : ''));
      if (problems.length) failed = true;
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
}
if (failed) process.exitCode = 1;
