import { chapterNumber, pipal, type Chapter } from '../data/book.ts';
import { sourceUrl } from './verify.ts';

export const piDirectories: Record<string, string> = {
  'pi-durable': 'durable',
  'pi-ai': 'ai',
  'pi-schema': 'schema',
  'pi-codemode': 'codemode',
  'pi-mcp': 'mcp',
  chord: 'chord'
};

export function chapterSource(path: string) {
  const match = /^node_modules\/@earendil-works\/([^/]+)\/?(.*)$/.exec(path);
  if (match && piDirectories[match[1]]) {
    return `${pipal.pi.repo}/tree/${pipal.pi.commit}/packages/${piDirectories[match[1]]}`;
  }
  return path.endsWith('/') ? `${pipal.repo}/tree/${pipal.commit}/${path}` : sourceUrl({ file: path }, pipal);
}

export function chapterLabel(chapter: Chapter) {
  const number = chapterNumber(chapter.slug);
  return number ? `Chapter ${number}` : 'Appendix';
}
