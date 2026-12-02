const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
const storage = {
  theme: 'pipal-book:theme',
  depth: 'pipal-book:depth',
  read: 'pipal-book:read',
  last: 'pipal-book:last'
};
function get(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function set(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Reading controls still work in memory. */ }
}

const themePicker = document.querySelector<HTMLSelectElement>('[data-theme-picker]');
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const storedTheme = get(storage.theme);
let theme = storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : 'system';
function applyTheme() {
  root.dataset.theme = theme === 'system' ? (system.matches ? 'dark' : 'light') : theme;
  if (themePicker) themePicker.value = theme;
  if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--paper').trim();
}
themePicker?.addEventListener('change', () => {
  theme = themePicker.value;
  set(storage.theme, theme);
  applyTheme();
});
system.addEventListener('change', applyTheme);
applyTheme();

const depthButtons = document.querySelectorAll<HTMLButtonElement>('[data-set-depth]');
const dives = document.querySelectorAll<HTMLDetailsElement>('details[data-deep-dive]');
function applyDepth(depth: string, updateDives: boolean) {
  root.dataset.depth = depth;
  for (const button of depthButtons) button.setAttribute('aria-pressed', String(button.dataset.setDepth === depth));
  if (updateDives) for (const dive of dives) dive.open = depth === 'deep';
}
function setDepth(depth: string) {
  set(storage.depth, depth);
  applyDepth(depth, true);
}
for (const button of depthButtons) button.addEventListener('click', () => setDepth(button.dataset.setDepth!));
applyDepth(root.dataset.depth ?? 'tour', false);
let printStates: boolean[] = [];
window.addEventListener('beforeprint', () => {
  printStates = [...dives].map(dive => dive.open);
  for (const dive of dives) dive.open = true;
});
window.addEventListener('afterprint', () => {
  dives.forEach((dive, index) => { dive.open = printStates[index]; });
});

function readChapters(): string[] {
  try {
    const value: unknown = JSON.parse(get(storage.read) ?? '[]');
    return Array.isArray(value) ? value.filter(entry => typeof entry === 'string') : [];
  } catch { return []; }
}
function showReadMarks() {
  const read = new Set(readChapters());
  for (const mark of document.querySelectorAll<HTMLElement>('[data-read-mark]')) mark.hidden = !read.has(mark.dataset.readMark!);
}
showReadMarks();
window.addEventListener('storage', event => {
  if (event.key === storage.read || event.key === null) showReadMarks();
});

const last = get(storage.last);
for (const link of document.querySelectorAll<HTMLElement>('[data-continue]')) link.hidden = link.dataset.continue !== last;

const article = document.querySelector<HTMLElement>('.chapter-article');
const slug = article?.dataset.chapterSlug;
if (slug) set(storage.last, slug);
const end = document.querySelector<HTMLElement>('[data-reading-end]');
if (slug && end && article) {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    const read = readChapters();
    if (!read.includes(slug)) set(storage.read, JSON.stringify([...read, slug]));
    showReadMarks();
    observer.disconnect();
  });
  observer.observe(end);
}

if (article) {
  const progress = document.querySelector<HTMLElement>('[data-reading-progress]');
  if (progress) {
    const update = () => {
      const bounds = article.getBoundingClientRect();
      const distance = Math.max(1, bounds.height + bounds.top + window.scrollY - window.innerHeight);
      progress.style.scale = `${Math.min(1, window.scrollY / distance)} 1`;
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    new ResizeObserver(update).observe(article);
    update();
  }
}

const contents = document.querySelector<HTMLDialogElement>('[data-chapter-contents]');
document.querySelector('[data-open-contents]')?.addEventListener('click', () => contents?.showModal());
contents?.addEventListener('click', event => { if (event.target === contents) contents.close(); });

interface SearchMatch { url: string; excerpt: string; title?: string }
interface SearchPage extends SearchMatch { meta: { title?: string }; sub_results?: SearchMatch[] }
interface Pagefind {
  options(options: { baseUrl: string }): Promise<void>;
  search(query: string): Promise<{ results: { data(): Promise<SearchPage> }[] }>;
}
function excerptFragment(html: string) {
  // Pagefind adds <mark> around hits. Copy text and those marks only.
  const input = new DOMParser().parseFromString(html, 'text/html').body;
  const fragment = document.createDocumentFragment();
  for (const child of input.childNodes) {
    if (child instanceof HTMLElement && child.tagName === 'MARK') {
      const mark = document.createElement('mark');
      mark.textContent = child.textContent;
      fragment.append(mark);
    } else {
      fragment.append(child.textContent ?? '');
    }
  }
  return fragment;
}

const search = document.querySelector<HTMLDialogElement>('[data-search-dialog]');
if (search) {
  const field = search.querySelector('input')!;
  const status = search.querySelector<HTMLElement>('.search-status')!;
  const results = search.querySelector<HTMLElement>('.search-results')!;
  const base = search.dataset.base!;
  let index: Promise<Pagefind> | undefined;
  let sequence = 0;
  let timer: ReturnType<typeof setTimeout>;
  function loadIndex() {
    return index ??= import(/* @vite-ignore */ search!.dataset.module!).then(async (module: Pagefind) => {
      await module.options({ baseUrl: base });
      return module;
    }).catch(error => {
      index = undefined;
      throw error;
    });
  }
  document.querySelector('[data-open-search]')?.addEventListener('click', () => search.showModal());
  search.addEventListener('click', event => { if (event.target === search) search.close(); });
  results.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a')) search.close();
  });
  field.addEventListener('input', () => {
    const query = field.value.trim();
    const current = ++sequence;
    clearTimeout(timer);
    results.replaceChildren();
    status.textContent = query ? 'Searching…' : '';
    if (!query) return;
    timer = setTimeout(async () => {
      try {
        const found = await (await loadIndex()).search(query);
        const pages = await Promise.all(found.results.slice(0, 12).map(result => result.data()));
        if (current !== sequence) return;
        status.textContent = found.results.length
          ? `${found.results.length} matching ${found.results.length === 1 ? 'chapter' : 'chapters'}`
          : 'No chapters found.';
        for (const page of pages) {
          const group = document.createElement('section');
          const title = document.createElement('h3');
          const link = document.createElement('a');
          link.href = page.url;
          link.textContent = page.meta.title ?? 'Chapter';
          title.append(link);
          group.append(title);
          for (const match of (page.sub_results?.length ? page.sub_results : [page]).slice(0, 3)) {
            const snippet = document.createElement('a');
            snippet.className = 'search-excerpt';
            snippet.href = match.url;
            snippet.append(excerptFragment(match.excerpt));
            group.append(snippet);
          }
          results.append(group);
        }
      } catch {
        if (current === sequence) status.textContent = 'Search is temporarily unavailable.';
      }
    }, 150);
  });
}

document.addEventListener('keydown', event => {
  const { target, key } = event;
  if (event.defaultPrevented || event.repeat || event.isComposing || !(target instanceof Element)) return;
  if (target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-keys]')) return;
  if (document.querySelector('dialog[open]') || event.altKey) return;
  const command = event.metaKey || event.ctrlKey;
  if ((command && key.toLowerCase() === 'k') || (!command && key === '/')) {
    if (!search) return;
    event.preventDefault();
    search.showModal();
    return;
  }
  if (command || event.shiftKey) return;
  if (key === 'd') setDepth(root.dataset.depth === 'deep' ? 'tour' : 'deep');
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const next = document.querySelector<HTMLAnchorElement>(`[data-chapter-nav="${key === 'ArrowLeft' ? 'prev' : 'next'}"]`);
    if (next) { event.preventDefault(); location.assign(next.href); }
  }
});
