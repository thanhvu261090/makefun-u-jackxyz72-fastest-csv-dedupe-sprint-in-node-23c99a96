// Fastest CSV Dedupe Sprint in Node — make.fun entry.
// The judged text is the main.mjs program below: it reads a CSV file
// from /input/<id>.in and writes the deduplicated CSV to
// /output/<id>.out — header once unchanged, exact duplicate data rows
// removed (whole-line comparison), first occurrence kept in original
// order, a single trailing empty line ignored, every output line
// ending in a newline. This file writes that program to entry.txt in
// MAKEFUN_OUTPUT_DIR (default /output) and prints it.
// Node.js standard library only, no network.

import { mkdirSync, writeFileSync } from 'node:fs';

const entry = `// CSV dedupe: header once unchanged, exact duplicates dropped,
// first occurrence kept in order. One indexOf pass, one Set.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input').find((f) => f.endsWith('.in'));
const text = readFileSync('/input/' + name, 'utf8');
const nl = text.indexOf('\\n');
const kept = text ? [text.slice(0, nl < 0 ? text.length : nl)] : [];
const seen = new Set();
let start = nl < 0 ? text.length : nl + 1;
while (start < text.length) {
  let end = text.indexOf('\\n', start);
  if (end < 0) end = text.length;
  const line = text.slice(start, end);
  start = end + 1;
  if (!line && start >= text.length) break; // single trailing empty line
  if (!seen.has(line)) { seen.add(line); kept.push(line); }
}
mkdirSync('/output', { recursive: true });
writeFileSync('/output/' + name.slice(0, -3) + '.out',
  kept.length ? kept.join('\\n') + '\\n' : '');
`;

if (entry.length < 1 || entry.length > 1000 || !entry.trim()) {
  throw new Error('entry must be 1-1000 non-blank characters');
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/entry.txt', entry);
process.stdout.write(entry);
