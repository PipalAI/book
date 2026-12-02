import { getCollection } from 'astro:content';
import { chapters } from '../data/book';
import { readingTime } from './words';
import { hasChapters } from './manuscript';

const manuscript = await hasChapters() ? await getCollection('chapters') : [];
const entries = new Map(manuscript.map(entry => [entry.id, entry]));
export const edition = (slug: string) => entries.get(slug);
export const chapterMinutes = (slug: string) => {
  const entry = edition(slug);
  return entry ? readingTime(entry.body ?? '') : undefined;
};

export const terms = new Map<string, { id: string; term: string; definition: string; chapter: typeof chapters[number] }>();
for (const chapter of chapters) {
  for (const term of edition(chapter.slug)?.data.terms ?? []) {
    if (!terms.has(term.id)) terms.set(term.id, { ...term, chapter });
  }
}
