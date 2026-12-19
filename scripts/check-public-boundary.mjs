#!/usr/bin/env node
// Public-source boundary gate. Fails closed on unapproved media, private
// history and local-path/identifier leakage. It intentionally embeds no
// restricted commercial terms or private asset identifiers; those are checked
// separately by the owner-review evidence scan.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const PUBLIC_BASE = 'f753eba9f3d5f4e7578636b29aa43707e948cf98';
const PUBLIC_AUTHOR = '97258089+CipherCuttle@users.noreply.github.com';
const approved = JSON.parse(readFileSync(join(root, 'docs/public/approved-media.json'), 'utf8'));
const allowedMedia = new Map(approved.media.map(item => [item.sha256, item.path]));
const allowedHashes = new Set(allowedMedia.keys());
const MEDIA_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg', '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.webm', '.mov', '.mp3', '.wav']);
const TEXT_EXT = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.md', '.mdx', '.css', '.html', '.txt', '.yml', '.yaml', '.sh', '.py', '.svg', '.xml', '.toml']);
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', 'test-results', 'playwright-report', '__pycache__']);
const GENERIC_PATTERNS = [
  ['absolute home path', /(?:^|[^\w])\/home\/[A-Za-z0-9._-]+\//m],
  ['absolute srv path', /(?:^|[^\w])\/srv\/[A-Za-z0-9._-]+\//m],
  ['absolute etc path', /(?:^|[^\w])\/etc\/[A-Za-z0-9._-]+\//m],
  ['private visual identifier pattern', /\bRO-[A-Z0-9]{8,}\b/],
];
const failures = [];
const rel = p => relative(root, p).replaceAll('\\', '/');
function git(args, options = {}) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, ...options });
}
function hashFile(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}
function walk(dir, onFile) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, onFile);
    else if (entry.isFile()) onFile(full);
  }
}

// 1. Public history boundary. CI must use fetch-depth: 0.
if (!existsSync(join(root, '.git'))) {
  failures.push('git history unavailable: public history boundary cannot be verified');
} else {
  try {
    git(['merge-base', '--is-ancestor', PUBLIC_BASE, 'HEAD']);
    const commits = git(['rev-list', '--no-merges', '--reverse', `${PUBLIC_BASE}..HEAD`]).trim().split('\n').filter(Boolean);
    if (!commits.length) failures.push('no public commits beyond the public base');
    // Merge commits are tolerated (GitHub PR merges and PR merge refs) only when
    // every non-merge commit in the range is on the allowed public author list.
    const merges = git(['rev-list', '--merges', `${PUBLIC_BASE}..HEAD`]).trim().split('\n').filter(Boolean);
    const authors = git(['log', '--no-merges', '--format=%ae', `${PUBLIC_BASE}..HEAD`]).trim().split('\n').filter(Boolean);
    for (const author of authors) if (author !== PUBLIC_AUTHOR) failures.push(`unexpected non-merge commit author: ${author}`);
    if (!failures.length) console.log(`history: ${commits.length} public non-merge commit(s) on ${PUBLIC_BASE.slice(0, 12)}${merges.length ? `, ${merges.length} merge commit(s) tolerated` : ', no merges'}`);
  } catch (error) {
    failures.push(`public history check failed (fetch-depth 0 required): ${error.message}`);
  }
}

// 2. Every tracked media file must be on the approved media ledger, and vice versa.
let tracked = [];
if (existsSync(join(root, '.git'))) {
  tracked = git(['ls-files', '-z']).split('\0').filter(Boolean);
} else {
  walk(root, file => tracked.push(rel(file)));
}
const seenMedia = new Set();
for (const path of tracked) {
  if (!MEDIA_EXT.has(extname(path).toLowerCase())) continue;
  seenMedia.add(path);
  const full = join(root, path);
  if (!existsSync(full)) { failures.push(`tracked media missing: ${path}`); continue; }
  const hash = hashFile(full);
  if (!allowedHashes.has(hash)) failures.push(`unapproved tracked media: ${path} (${hash})`);
}
for (const item of approved.media) {
  if (!seenMedia.has(item.path)) failures.push(`approved media missing from tracked tree: ${item.path}`);
}

// 3. Changed text files are scanned for local paths and private visual IDs.
let changed = [];
if (existsSync(join(root, '.git'))) {
  try {
    changed = git(['diff', '--name-only', '--diff-filter=ACMR', `${PUBLIC_BASE}..HEAD`]).split('\n').filter(Boolean);
  } catch (error) {
    failures.push(`changed-file scan unavailable: ${error.message}`);
  }
}
let scannedText = 0;
for (const path of changed) {
  if (!TEXT_EXT.has(extname(path).toLowerCase())) continue;
  const full = join(root, path);
  if (!existsSync(full) || statSync(full).size > 2_000_000) continue;
  scannedText += 1;
  const text = readFileSync(full, 'utf8');
  for (const [label, pattern] of GENERIC_PATTERNS) {
    if (pattern.test(text)) failures.push(`${label} in changed file ${path}`);
  }
}

// 4. Built client assets: only approved media, and no local paths/private IDs in text.
if (existsSync(join(root, '.next/static'))) {
  let builtMedia = 0, builtText = 0;
  walk(join(root, '.next/static'), file => {
    const ext = extname(file).toLowerCase();
    if (MEDIA_EXT.has(ext)) {
      builtMedia += 1;
      if (['.woff', '.woff2', '.ttf', '.otf'].includes(ext)) return;
      const hash = hashFile(file);
      if (!allowedHashes.has(hash)) failures.push(`unapproved built media: ${rel(file)} (${hash})`);
      return;
    }
    if (TEXT_EXT.has(ext) && statSync(file).size < 4_000_000) {
      builtText += 1;
      const text = readFileSync(file, 'utf8');
      for (const [label, pattern] of GENERIC_PATTERNS) {
        if (pattern.test(text)) failures.push(`${label} in built asset ${rel(file)}`);
      }
    }
  });
  console.log(`built assets scanned: ${builtMedia} media, ${builtText} text`);
}

if (failures.length) {
  console.error('Public boundary check FAILED:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`PASS public boundary: ${seenMedia.size} approved media files, ${scannedText} changed text files scanned, no local paths/private IDs, clean public history.`);
