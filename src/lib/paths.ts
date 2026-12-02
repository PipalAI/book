/**
 * The book can be served from a path, such as /pipal-book/ on GitHub Pages.
 * Every internal link goes through href() so that it carries that base path.
 */
// import.meta.env is absent when a script imports this file outside Vite.
const base = (import.meta.env?.BASE_URL ?? '/').replace(/\/+$/, '');

/** Prefix a root-relative path with the site's base path. Other links pass through. */
export function href(path: string): string {
  return path.startsWith('/') && !path.startsWith('//') ? base + path : path;
}

/** The path of a chapter or page, for example pagePath('follow-one-message'). */
export const pagePath = (slug: string, hash?: string) => href(`/${slug}/${hash ? `#${hash}` : ''}`);
