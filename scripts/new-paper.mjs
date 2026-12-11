#!/usr/bin/env node
// Scaffolds content/papers/<slug>/ from the arXiv API (no key needed).
// Usage: node scripts/new-paper.mjs <arxiv-id> <slug> <topic-code> [--refresh]
// --refresh updates title, authors and year in an existing paper.json and leaves everything else alone.
// arXiv asks API users to keep the acknowledgement "Thank you to arXiv for use of its open access interoperability." on the site.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
const [id, slug, topic, flag] = process.argv.slice(2);
if (!id || !slug || !topic) { console.error('Usage: new-paper.mjs <arxiv-id> <slug> <topic-code> [--refresh]'); process.exit(1); }
const res = await fetch(`https://export.arxiv.org/api/query?id_list=${encodeURIComponent(id)}`);
const xml = await res.text();
const entry = xml.split('<entry>')[1];
if (!entry) { console.error('No arXiv entry found for ' + id); process.exit(1); }
const tag = (t, s = entry) => (s.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]?.replace(/\s+/g, ' ').trim();
const title = tag('title');
const authors = [...entry.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>/g)].map((m) => m[1].trim());
const year = Number(tag('published').slice(0, 4));
const dir = `content/papers/${slug}`;
const file = `${dir}/paper.json`;
if (flag === '--refresh') {
  if (!existsSync(file)) { console.error('No paper.json to refresh'); process.exit(1); }
  const p = JSON.parse(readFileSync(file, 'utf8'));
  Object.assign(p, { title, authors, year });
  writeFileSync(file, JSON.stringify(p, null, 2) + '\n');
  console.log(`Refreshed ${file}`); process.exit(0);
}
if (existsSync(file)) { console.error(`${file} exists; use --refresh`); process.exit(1); }
// next free code for the topic
const used = readdirSync('content/papers').map((s) => { try { return JSON.parse(readFileSync(`content/papers/${s}/paper.json`, 'utf8')).code; } catch { return null; } }).filter((c) => c?.startsWith(topic + '-'));
const next = String(Math.max(0, ...used.map((c) => Number(c.split('-')[1]))) + 1).padStart(3, '0');
mkdirSync(dir, { recursive: true });
writeFileSync(file, JSON.stringify({ slug, code: `${topic}-${next}`, topic, title, shortTitle: title.split(':')[0], authors, year, arxiv: { id }, summary: 'TODO: one sentence in plain words.', status: 'in-the-works', corrections: [] }, null, 2) + '\n');
const order = JSON.parse(readFileSync('content/order.json', 'utf8'));
if (!order.includes(slug)) { order.push(slug); writeFileSync('content/order.json', JSON.stringify(order, null, 2) + '\n'); }
console.log(`Created ${file} as ${topic}-${next}. Write the summary, then commit.`);
