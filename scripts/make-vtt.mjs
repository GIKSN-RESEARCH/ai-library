#!/usr/bin/env node
// transcript.json -> apps/web/public/media/<slug>/captions.vtt
// Usage: node scripts/make-vtt.mjs <slug> <film-length-seconds>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [slug, lenArg] = process.argv.slice(2);
if (!slug || !lenArg) { console.error('Usage: make-vtt.mjs <slug> <film-length-seconds>'); process.exit(1); }
const cues = JSON.parse(readFileSync(`content/papers/${slug}/transcript.json`, 'utf8'));
const end = Number(lenArg);
const ts = (s) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = (s % 60).toFixed(3).padStart(6, '0'); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${x}`; };
let out = 'WEBVTT\n\n';
cues.forEach((c, i) => { const to = i + 1 < cues.length ? cues[i + 1].t : end; out += `${i + 1}\n${ts(c.t)} --> ${ts(to)}\n${c.text}\n\n`; });
mkdirSync(`apps/web/public/media/${slug}`, { recursive: true });
writeFileSync(`apps/web/public/media/${slug}/captions.vtt`, out);
console.log(`Wrote ${cues.length} cues.`);
