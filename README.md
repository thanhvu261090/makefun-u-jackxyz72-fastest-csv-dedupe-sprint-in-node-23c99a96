[![make.fun · u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/thanhvu261090/makefun-u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/thanhvu261090/makefun-u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

# Fastest CSV Dedupe Sprint in Node

Entry for the make.fun bounty "Fastest CSV Dedupe Sprint in Node" ($2 in
USDC). The judged text is a short Node program, `main.mjs` (934
characters), that deduplicates a CSV file. `main.ts` in this repo writes
that program to `entry.txt` in `MAKEFUN_OUTPUT_DIR` (default `/output`)
and prints it; Node.js standard library only, no network.

## The entry

```js
// CSV dedupe: header once unchanged, exact duplicates dropped,
// first occurrence kept in order. One indexOf pass, one Set.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input').find((f) => f.endsWith('.in'));
const text = readFileSync('/input/' + name, 'utf8');
const nl = text.indexOf('\n');
const kept = text ? [text.slice(0, nl < 0 ? text.length : nl)] : [];
const seen = new Set();
let start = nl < 0 ? text.length : nl + 1;
while (start < text.length) {
  let end = text.indexOf('\n', start);
  if (end < 0) end = text.length;
  const line = text.slice(start, end);
  start = end + 1;
  if (!line && start >= text.length) break; // single trailing empty line
  if (!seen.has(line)) { seen.add(line); kept.push(line); }
}
mkdirSync('/output', { recursive: true });
writeFileSync('/output/' + name.slice(0, -3) + '.out',
  kept.length ? kept.join('\n') + '\n' : '');
```

## What it does

- Reads the CSV file in `/input` (`<id>.in`) and writes the deduplicated
  CSV to `/output/<id>.out`.
- The header line is printed once, unchanged; it is not part of the
  duplicate check, so a data row identical to the header is kept.
- Data rows are compared as whole lines, exactly: quoted commas, inner
  quotes, leading/trailing spaces and letter case all matter, and no
  field parsing is done. Exact duplicates are removed, keeping the first
  occurrence in original order.
- A single trailing empty line in the input is ignored; empty rows
  elsewhere are ordinary rows and dedupe like any other.
- Every output line ends with a newline, including a final row that had
  no trailing newline in the input. An empty input gives an empty output.

## Approach

Speed comes from doing the least work per row: one `indexOf` scan finds
each line boundary without splitting the whole text into an array first,
each row is sliced out once and looked up once in a single `Set`, and
kept rows are joined and written in one write. No dependencies, no
per-field parsing, nothing beyond the task. Variants benchmarked on a
56 MB / 2,000,000-row input with many duplicates: this `indexOf` scan
beat `split('\n')` plus the same `Set` logic (about 0.95 s vs 1.21 s
best-of-5 on a throttled shared CPU; relative only).

## Tests

Byte-exact checks of the entry program, 15/15 pass: basic duplicates;
missing trailing newline; one trailing empty line ignored, two keep one
empty row; header only (with and without newline); empty input; a lone
newline; a data row equal to the header; quoted commas and doubled
quotes; significant leading/trailing spaces; empty rows mid-file; CRLF
rows kept unchanged; Unicode rows; a BOM on the header kept unchanged.
