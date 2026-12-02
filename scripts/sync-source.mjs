#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { chmod, copyFile, mkdir, mkdtemp, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pipal } from '../src/data/book.ts';
import { piDirectories } from '../src/lib/reading.ts';

const checkout = resolve(process.env.PIPAL_REPO ?? '../pipal');
const installed = join(checkout, 'node_modules/.pnpm');
const source = resolve('.source');

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'inherit', 'pipe'] });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command}: ${result.stderr.trim()}`);
}

async function copyTree(from, to, keep) {
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const input = join(from, entry.name);
    const output = join(to, entry.name);
    if (entry.isDirectory()) await copyTree(input, output, keep);
    else if (entry.isFile() && keep(entry.name)) {
      await mkdir(to, { recursive: true });
      await copyFile(input, output);
    }
  }
}

async function permissions(folder, writable, keepRootWritable = false) {
  if (writable) await chmod(folder, 0o755);
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) await permissions(path, writable);
    if (entry.isFile()) await chmod(path, writable ? 0o644 : 0o444);
  }
  if (!writable) await chmod(folder, keepRootWritable ? 0o755 : 0o555);
}

const packages = (await readdir(installed)).sort();
const staging = await mkdtemp(resolve('.source-sync-'));
const next = join(staging, 'next');
const backup = join(staging, 'previous');
let installedSnapshot = false;
try {
  const pipalDir = join(next, 'pipal');
  const archive = join(staging, 'pipal.tar');
  await mkdir(pipalDir, { recursive: true });
  run('git', ['-C', checkout, 'archive', '--format=tar', '-o', archive, pipal.commit, '--', '.', ':(exclude)data', ':(exclude)config.toml']);
  run('tar', ['-xf', archive, '-C', pipalDir]);
  for (const name of Object.keys(piDirectories)) {
    const prefix = `@earendil-works+${name}@${pipal.pi.version}`;
    const match = packages.find(folder => folder === prefix || folder.startsWith(prefix + '_'));
    if (!match) throw new Error(`Install @earendil-works/${name}@${pipal.pi.version} in the Pipal checkout first.`);
    const from = join(installed, match, 'node_modules', '@earendil-works', name);
    const to = join(next, 'pi', name);
    await mkdir(to, { recursive: true });
    for (const file of ['README.md', 'package.json']) {
      await copyFile(join(from, file), join(to, file));
    }
    const changelog = join(from, 'CHANGELOG.md');
    if (existsSync(changelog)) await copyFile(changelog, join(to, 'CHANGELOG.md'));
    if (existsSync(join(from, 'docs'))) await copyTree(join(from, 'docs'), join(to, 'docs'), () => true);
    await copyTree(join(from, 'dist'), join(to, 'dist'), file => file.endsWith('.d.ts'));
  }
  await writeFile(join(next, 'COMMIT'), `${pipal.commit}\n`);
  // macOS requires a writable directory root for renames across parents.
  await permissions(next, false, true);
  const hasPrevious = existsSync(source);
  let previousMode;
  if (hasPrevious) {
    const mode = (await stat(source)).mode & 0o7777;
    if (!(mode & 0o200)) {
      await chmod(source, mode | 0o200);
      previousMode = mode;
    }
  }
  try {
    if (hasPrevious) await rename(source, backup);
    await rename(next, source);
    installedSnapshot = true;
  } catch (error) {
    let previous = source;
    try {
      if (existsSync(backup)) {
        previous = backup;
        await rename(backup, source);
        previous = source;
      }
    } finally {
      if (previousMode !== undefined) await chmod(previous, previousMode);
    }
    throw error;
  }
  console.log(`Refreshed .source at Pipal ${pipal.commit} and Pi ${pipal.pi.version}.`);
} finally {
  // Preserve the old snapshot if restoring it failed.
  if (!installedSnapshot && existsSync(backup)) {
    console.error(`Previous snapshot retained at ${backup}`);
  } else {
    await permissions(staging, true);
    await rm(staging, { recursive: true, force: true });
  }
}
