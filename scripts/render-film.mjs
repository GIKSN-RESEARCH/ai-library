import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [mode, slug, frame] = process.argv.slice(2);
const still = mode === 'still';

if (!/^[a-z0-9-]+$/.test(slug ?? '') || (still && !/^\d+$/.test(frame ?? ''))) {
  console.error(still ? 'Usage: pnpm films:still <slug> <frame>' : 'Usage: pnpm films:render <slug>');
  process.exit(1);
}

const filename = still ? `${slug}-${frame}.png` : `${slug}.mp4`;
const output = fileURLToPath(new URL(`../exports/${filename}`, import.meta.url));
const options = still ? [`--frame=${frame}`, '--image-format=png'] : ['--codec=h264', '--crf=18', '--pixel-format=yuv420p'];
const result = spawnSync('remotion', [mode, 'src/index.ts', slug, output, '--gl=swangle', ...options], { stdio: 'inherit' });

if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
