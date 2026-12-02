import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { chapterDirectory, hasChapters } from './lib/manuscript';

/**
 * A chapter's title, part, level and summary live in src/data/book.ts.
 * Frontmatter carries only what belongs to the prose itself.
 */
const chapterFiles = glob({ pattern: '*.mdx', base: chapterDirectory });
const chapters = defineCollection({
  loader: {
    ...chapterFiles,
    async load(context) {
      // An empty manuscript is valid while the book is being written.
      if (!context.watcher && !await hasChapters(context.config.root)) {
        context.store.clear();
        return;
      }
      await chapterFiles.load(context);
    }
  },
  schema: z.object({
    /** Glossary entries this chapter introduces. The glossary page collects them. */
    terms: z.array(z.object({ id: z.string(), term: z.string(), definition: z.string() })).default([]),
    /** Set while a chapter is unfinished. Drafts build but are marked in the contents. */
    draft: z.boolean().default(false)
  })
});

export const collections = { chapters };
