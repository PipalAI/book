/**
 * Build-time checks that keep the book honest.
 *
 * Every citation and every quoted excerpt is compared with the read-only snapshot in
 * .source/ (Pipal at the pinned revision, and the documentation of the Pi packages it
 * pins). A mismatch throws, which fails the build and names the place.
 *
 * Runs on the server only: in .astro components, integrations and scripts.
 * When .source/ is missing, for example in a fresh clone, snapshot checks are skipped.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';

export type Repo = 'pipal' | 'pi';
export interface Citation {
  /** Path in the repository, such as packages/core/src/index.ts. */
  file: string;
  repo?: Repo;
}

const root = resolve(process.cwd(), '.source');
/** Where each Pi package lives in the Pi repository, and in the snapshot. */
const piPackages: Record<string, string> = {
  'packages/durable/': 'pi-durable/',
  'packages/ai/': 'pi-ai/',
  'packages/schema/': 'pi-schema/',
  'packages/codemode/': 'pi-codemode/',
  'packages/mcp/': 'pi-mcp/',
  'packages/chord/': 'chord/'
};

export const sourceAvailable = process.env.BOOK_VERIFY !== 'off' && existsSync(resolve(root, 'pipal'));

function locate({ file, repo = 'pipal' }: Citation, where: string) {
  if (file.startsWith('/') || file.split('/').includes('..')) throw new Error(`${where}: cite a path inside the repository, not ${file}`);
  if (repo === 'pipal') return resolve(root, 'pipal', file);
  const prefix = Object.keys(piPackages).find(key => file.startsWith(key));
  if (!prefix) throw new Error(`${where}: a Pi citation starts with one of ${Object.keys(piPackages).join(', ')} (got ${file})`);
  const rest = file.slice(prefix.length);
  // The snapshot also holds built type declarations. They are not files in the Pi repository, so a link to them would be dead.
  if (!/^(?:README\.md|CHANGELOG\.md|docs\/.+)$/.test(rest)) {
    throw new Error(`${where}: cite a Pi package by its README.md, CHANGELOG.md or docs/, which exist in the Pi repository (got ${file})`);
  }
  return resolve(root, 'pi', piPackages[prefix] + rest);
}

/** Locate a cited file in the pinned snapshot. */
function citedFile(citation: Citation, where: string) {
  const path = locate(citation, where);
  if (!path.startsWith(root + sep)) throw new Error(`${where}: ${citation.file} is outside the snapshot`);
  if (!statSync(path, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`${where}: ${citation.repo ?? 'pipal'}:${citation.file} does not exist as a file at the pinned revision`
      + (citation.repo === 'pi' ? ' (only a Pi package’s README, changelog and docs can be cited)' : ''));
  }
  return path;
}

/** Citations carry a file path without a line range. */
function verifyFileOnly(citation: object, where: string) {
  if ('lines' in citation) {
    throw new Error(`${where}: citations name the file only. Remove the lines property.`);
  }
}

/** The cited file exists at the pinned revision. */
export function verifyCitation(citation: Citation, where: string) {
  verifyFileOnly(citation, where);
  if (sourceAvailable) citedFile(citation, where);
}

const squeeze = (text: string) => text.replace(/\s+/g, '');
/** A line that stands for omitted code: "// …", "# …", "<!-- … -->", also with three dots. */
const elision = /^\s*(?:\/\/|#|\/\*|<!--|--|;)?\s*(?:…|\.\.\.)\s*(?:\*\/|-->)?\s*$/;

/**
 * The excerpt appears in the cited file. Whitespace is ignored, so an excerpt may be
 * re-wrapped and re-indented. Lines that hold only an ellipsis split it into pieces,
 * and each piece must appear in the file, in order.
 */
export function verifyExcerpt(excerpt: Citation & { text: string }, where: string) {
  verifyFileOnly(excerpt, where);
  if (!sourceAvailable) return;
  const cited = squeeze(readFileSync(citedFile(excerpt, where), 'utf8'));
  const pieces: string[] = [];
  let piece: string[] = [];
  for (const line of excerpt.text.split('\n')) {
    if (elision.test(line)) { pieces.push(piece.join('\n')); piece = []; } else piece.push(line);
  }
  pieces.push(piece.join('\n'));
  let from = 0;
  for (const text of pieces.map(squeeze).filter(Boolean)) {
    const at = cited.indexOf(text, from);
    if (at < 0) {
      throw new Error(`${where}: this excerpt does not appear in ${excerpt.file} at the pinned revision.\n`
        + `Quote the source exactly (only whitespace may differ). First piece that did not match:\n${text.slice(0, 200)}`);
    }
    from = at + text.length;
  }
}

/** A permanent link to the cited file on GitHub. */
export function sourceUrl({ file, repo = 'pipal' }: Citation, pinned: { repo: string; commit: string; pi: { repo: string; commit: string } }) {
  const target = repo === 'pi' ? pinned.pi : pinned;
  return `${target.repo}/blob/${target.commit}/${file}`;
}
