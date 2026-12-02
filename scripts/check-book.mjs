#!/usr/bin/env node
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { parseFrontmatter } from 'astro/markdown';
import { MetaOptions } from 'astro-expressive-code';
import { chapters, chapterBySlug, parts } from '../src/data/book.ts';
import { verifyCitation } from '../src/lib/verify.ts';
import { maskMdxData, prose, wordCount } from '../src/lib/words.ts';
import { checkExcerpt } from './lib/excerpts.mjs';

const { values: { strict, 'excerpts-only': excerptsOnly }, positionals } = parseArgs({
  allowPositionals: true, options: { strict: { type: 'boolean' }, 'excerpts-only': { type: 'boolean' } }
});
const directory = 'src/content/chapters';
const files = readdirSync(directory).filter(file => file.endsWith('.mdx')).sort();
const known = new Set(chapters.map(chapter => chapter.slug));
const pages = new Set(['/', '/contents/', '/glossary/', ...parts.map(part => `/part/${part.id}/`), ...[...known].map(slug => `/${slug}/`)]);
const definitions = new Set();
const selected = new Set(positionals.map(file => basename(file).replace(/\.mdx$/, '')));
let errors = 0;
function report(where, message, error = false) {
  console.error(`${where}: ${error ? 'error' : 'warning'}: ${message}`);
  if (error) errors++;
}

const documents = new Map();
const paths = files.map(file => join(directory, file));
const styleGuide = 'src/content/examples/style-guide.mdx';
paths.push(styleGuide);
for (const path of paths) {
  const slug = basename(path, '.mdx');
  const raw = readFileSync(path, 'utf8');
  try {
    const { frontmatter, content } = parseFrontmatter(raw, { fileId: resolve(path) });
    for (const term of frontmatter.terms ?? []) definitions.add(term.id);
    documents.set(slug, { path, raw, content });
  } catch (error) {
    report(path, error.message, true);
  }
  if (!excerptsOnly && path !== styleGuide && !known.has(slug)) report(path, 'No chapter in src/data/book.ts has this slug.', true);
}
const missing = chapters.filter(chapter => !files.includes(`${chapter.slug}.mdx`));
if (!excerptsOnly && (strict || selected.size === 0)) {
  if (missing.length) report(directory, `${missing.length} chapter files are missing: ${missing.map(chapter => chapter.slug).join(', ')}.`, strict);
} else if (!excerptsOnly) {
  for (const slug of selected) if (!known.has(slug) && !documents.has(slug)) report(slug, 'Unknown chapter.', true);
  for (const chapter of missing) if (selected.has(chapter.slug)) report(chapter.slug, 'Chapter file is missing.');
}

const avoidSection = readFileSync('AUTHORING.md', 'utf8').match(/^- Hype and filler: \*([^*]+)\*\./m);
const avoid = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${avoidSection[1].split(', ').map(phrase => phrase.replaceAll("'", "['’]")).join('|')})(?![\p{L}\p{N}])`, 'giu');
const mask = text => text.replace(/[^\n]/g, ' ');
const attributes = text => Object.fromEntries([...text.matchAll(/([\w-]+)\s*=\s*(\{\s*)?(?:"([^"]*)"|'([^']*)')(?:\s*\})?/g)]
  .map(match => [match[1], match[3] ?? match[4]]));
const sourceTag = /<Source(?=[\s/>])((?:"[^"]*"|'[^']*'|[^"'<>])*)>/g;
const sourceProps = /^(?:\s+(?:file|label|repo)\s*=\s*(?:"[^"]*"|'[^']*'))*\s*\/?$/;
const legacyChipProp = /"[^"]*"|'[^']*'|(\blines(?=\s|=|\/|$))/g;
const legacyFigureSource = /\b(?:source\s*=\s*\{\s*\{|code\s*:\s*\{)((?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60|[^"'\x60{}])*)\}/g;
const propertyKey = /(?:^|,)\s*(?:(\w+)|'([^']*)'|"([^"]*)")\s*:|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60/g;

function checkSources(visible, original, lookup) {
  let previous;
  for (const match of visible.matchAll(sourceTag)) {
    const [, propsText] = match;
    const address = lookup(match.index);
    try {
      if ([...propsText.matchAll(legacyChipProp)].some(match => match[1])) {
        throw new Error('<Source> citations name the file only. Remove the lines prop.');
      }
      const { file, repo, label } = attributes(propsText);
      if (!sourceProps.test(propsText) || !file || (repo !== undefined && !['pipal', 'pi'].includes(repo))) {
        throw new Error('<Source> needs a literal file prop and supports optional label and pipal or pi repo props.');
      }
      const key = JSON.stringify([file, repo, label]);
      if (previous?.key === key && /^\s*$/.test(original.slice(previous.end, match.index))) {
        report(address, '<Source> cites the same file twice in a row.', true);
      }
      previous = { key, end: match.index + match[0].length };
      verifyCitation({ file, repo }, address);
    } catch (error) {
      report(address, error.message.replace(address + ': ', ''), true);
    }
  }
}

const openingFence = /^([ \t]*)(`{3,}|~{3,})\s*(\S*)[ \t]*(.*)$/;
const required = ['Lede', 'Learn', 'Recap', 'Quiz'];

for (const [slug, { path, raw, content }] of documents) {
  if (selected.size && !selected.has(slug)) continue;
  const startLine = raw.slice(0, raw.length - content.length).split('\n').length;
  const lines = content.split(/\r?\n/);
  const checked = [...lines];
  let fence;
  for (const [index, line] of lines.entries()) {
    if (fence) {
      checked[index] = '';
      const closing = line.trim();
      if (closing.length >= fence.marker.length && [...closing].every(char => char === fence.marker[0])) {
        const meta = new MetaOptions(fence.meta);
        const excerpt = `${path}:${startLine + fence.index}`;
        try {
          checkExcerpt(meta, lines.slice(fence.index + 1, index).join('\n'), excerpt);
        } catch (error) { report(excerpt, error.message.replace(`${excerpt}: `, ''), true); }
        fence = undefined;
      }
      continue;
    }
    const opening = openingFence.exec(line);
    if (opening) {
      fence = { marker: opening[2], meta: opening[4], index };
      checked[index] = '';
    }
  }
  if (fence) report(`${path}:${startLine + fence.index}`, 'Unclosed code fence.', true);
  if (excerptsOnly) continue;

  // Preserve offsets while hiding examples, comments and inline code.
  const markdown = checked.map((line, index) => line || mask(lines[index])).join('\n')
    .replace(/\{\/\*[\s\S]*?\*\/\}|<!--[\s\S]*?-->/g, mask);
  const visible = markdown.replace(/(`+)[^\n]*?\1/g, mask);
  const lookup = index => `${path}:${startLine + visible.slice(0, index).split('\n').length - 1}`;
  checkSources(visible, lines.join('\n'), lookup);
  for (const match of markdown.matchAll(legacyFigureSource)) {
    const keys = new Set([...match[1].matchAll(propertyKey)].map(([, bare, single, double]) => bare ?? single ?? double));
    if (keys.has('file') && keys.has('lines')) {
      report(lookup(match.index), 'Figure citations name the file only. Remove the lines property.', true);
    }
  }
  if (path === styleGuide) continue;
  const appendix = chapterBySlug(slug)?.part === 'appendix';
  const manuscript = maskMdxData(markdown);
  let cursor = -1;
  for (const tag of appendix ? ['Lede', 'Recap'] : required) {
    const index = manuscript.search(new RegExp(`<${tag}(?=[\\s/>])`));
    if (index < 0) report(path, `Missing <${tag}>.`, true);
    else if (index < cursor) report(lookup(index), `<${tag}> is out of order.`, true);
    else cursor = index;
  }
  const figureTags = /<(?:Figure|Walkthrough|Explorer|FileTree|Anatomy|Compare|StreamPlayer)(?=[\s/>])/g;
  const outsideFigures = manuscript.replace(/(<Figure\b[^]*?<\/Figure>)/g, ' <Figure> ');
  if (!appendix && [...outsideFigures.matchAll(figureTags)].length < 2) report(path, 'Include at least two figures.', true);
  for (const h1 of manuscript.matchAll(/^ {0,3}#\s+.+/gm)) report(lookup(h1.index), 'The layout supplies the h1.', true);

  for (const match of markdown.matchAll(/\]\(\s*<?(\/(?!\/)[^\s>)]+)|\bhref\s*=\s*(?:\{\s*)?["'](\/(?!\/)[^"'\s]+)|^\s*\[[^\]\n]+\]:\s*<?(\/(?!\/)[^\s>]+)/gm)) {
    const url = match[1] ?? match[2] ?? match[3];
    if (!pages.has(url.split(/[?#]/)[0])) report(lookup(match.index), `Unknown page or missing trailing slash: ${url}`, true);
  }
  for (const match of visible.matchAll(/<Term\b((?:"[^"]*"|'[^']*'|[^"'<>])*)>/g)) {
    const { id } = attributes(match[1]);
    if (!definitions.has(id)) report(lookup(match.index), `Undefined term ${id ?? '(missing id)'}.`);
  }

  let deepWords = 0;
  const tour = manuscript.replace(/<DeepDive\b[^>]*>([\s\S]*?)<\/DeepDive>/g, (_, text) => {
    deepWords += wordCount(text);
    return '';
  });
  const tourWords = wordCount(tour);
  console.log(`${path}: ${tourWords} tour words, ${deepWords} deep-dive words`);
  if (!appendix && (tourWords < 900 || tourWords > 1600)) report(path, 'Tour length outside 900–1,600 words.');
  if (!appendix && (deepWords < 300 || deepWords > 1200)) report(path, 'Deep-dive length outside 300–1,200 words.');
  const copy = prose(manuscript);
  for (const match of copy.matchAll(avoid)) report(lookup(match.index), `Avoid “${match[0]}”.`);
  const dashes = [...copy.matchAll(/—/g)];
  for (const match of dashes.slice(1)) report(lookup(match.index), 'Use at most one em dash per chapter.');
}
if (errors) process.exitCode = 1;
