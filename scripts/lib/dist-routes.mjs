// Serve the built site to a Playwright browser without opening a network port.
// Every request to http://book.test is answered from the dist directory.
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

export const origin = 'http://book.test';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml'
};

/**
 * @param {import('@playwright/test').BrowserContext} context
 * @param {{ dist?: string, base?: string }} [options] base is the site's base path, such as "/" or "/pipal-book/".
 */
export async function serveDist(context, { dist = process.env.BOOK_OUT_DIR ?? 'dist', base = process.env.BOOK_BASE ?? '/' } = {}) {
  const root = resolve(dist);
  const prefix = base.endsWith('/') ? base : base + '/';
  await context.route(origin + '/**', async route => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    const notFound = async () => route.fulfill({
      status: 404, contentType: types['.html'], body: await readFile(join(root, '404.html')).catch(() => 'Not found')
    });
    if (!(path + '/').startsWith(prefix)) return notFound();
    let file = normalize(join(root, path.slice(prefix.length - 1)));
    if (file !== root && !file.startsWith(root + sep)) return notFound();
    if (await stat(file).then(info => info.isDirectory(), () => false)) file = join(file, 'index.html');
    const body = await readFile(file).catch(() => undefined);
    if (!body) return notFound();
    return route.fulfill({ status: 200, contentType: types[extname(file)] ?? 'application/octet-stream', body });
  });
  // Anything else would leave the machine. The book makes no outside requests.
  await context.route(url => !url.href.startsWith(origin) && /^https?:/.test(url.href), route => route.abort());
}
