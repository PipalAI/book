import { readdir } from 'node:fs/promises';

export const chapterDirectory = './src/content/chapters';
export const hasChapters = async (root?: URL) =>
  (await readdir(root ? new URL(chapterDirectory, root) : chapterDirectory)).some(file => file.endsWith('.mdx'));
