#!/usr/bin/env node
// transcript.json -> apps/web/public/media/<slug>/captions.vtt
// Usage: node scripts/make-vtt.mjs <slug> <film-length-seconds>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { renderVtt } from '../packages/films/src/captions.ts';
const [slug, lenArg] = process.argv.slice(2);
if (!slug || !lenArg) { console.error('Usage: make-vtt.mjs <slug> <film-length-seconds>'); process.exit(1); }
const cues = JSON.parse(readFileSync(`content/papers/${slug}/transcript.json`, 'utf8'));
mkdirSync(`apps/web/public/media/${slug}`, { recursive: true });
writeFileSync(`apps/web/public/media/${slug}/captions.vtt`, renderVtt(cues, Number(lenArg)));
console.log(`Wrote ${cues.length} cues.`);
