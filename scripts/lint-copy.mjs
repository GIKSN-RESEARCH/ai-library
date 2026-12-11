#!/usr/bin/env node
// Fails on em dashes, spaced en dashes and likely Oxford commas in content and UI strings.
// Usage: node scripts/lint-copy.mjs [paths...]   (defaults: content apps/web/src)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const roots = process.argv.slice(2).length ? process.argv.slice(2) : ['content', 'apps/web/src'];
const exts = new Set(['.json', '.astro', '.tsx', '.ts', '.md', '.mdx', '.html']);
const skip = new Set(['node_modules', 'dist', '.astro']);
const rules = [
  { re: /\u2014/g, msg: 'em dash' },
  { re: / \u2013 /g, msg: 'en dash used as punctuation' },
  // "a, b, and c" / "a, b, or c": a comma before and/or after an earlier comma in the same clause
  { re: /\b[\w'-]+, [\w' -]+, (and|or) \w/g, msg: 'possible Oxford comma' },
];
const files = [];
const walk = (p) => {
  let s; try { s = statSync(p); } catch { return; }
  if (s.isDirectory()) { for (const f of readdirSync(p)) if (!skip.has(f)) walk(join(p, f)); }
  else if (exts.has(extname(p))) files.push(p);
};
roots.forEach(walk);
let bad = 0;
for (const f of files) {
  const lines = readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const { re, msg } of rules) {
      re.lastIndex = 0;
      if (re.test(line)) { bad++; console.log(`${f}:${i + 1}  ${msg}\n    ${line.trim().slice(0, 160)}`); }
    }
  });
}
if (bad) { console.error(`\n${bad} copy problem(s). Rewrite without em dashes or Oxford commas.`); process.exit(1); }
console.log(`Copy lint passed (${files.length} files).`);
