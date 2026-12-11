import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [mode, slug, frame] = process.argv.slice(2);
const still = mode === 'still';

if ((mode !== 'still' && mode !== 'render')
  || !/^[a-z0-9-]+$/.test(slug ?? '') || (still && !/^\d+$/.test(frame ?? ''))) {
  console.error(still ? 'Usage: pnpm films:still <slug> <frame>' : 'Usage: pnpm films:render <slug>');
  process.exit(1);
}

const filename = still ? `${slug}-${frame}.png` : `${slug}.mp4`;
const output = fileURLToPath(new URL(`../exports/${filename}`, import.meta.url));
const options = still
  ? [`--frame=${frame}`, '--image-format=png', '--props={"captions":false,"narration":false}']
  : ['--codec=h264', '--crf=18', '--pixel-format=yuv420p', '--color-space=bt709'];
const extra = process.argv.slice(still ? 5 : 4);

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.status ?? result.signal}`);
}

mkdirSync(dirname(output), { recursive: true });
run('remotion', [mode, 'src/index.ts', slug, output, '--gl=swangle', ...options, ...extra]);

if (still) {
  const media = fileURLToPath(new URL(`../apps/web/public/media/${slug}/`, import.meta.url));
  mkdirSync(media, { recursive: true });
  const temporary = mkdtempSync(join(media, '.still-'));
  try {
    await sharp(output).resize(1600, 900).webp({ lossless: true }).toFile(join(temporary, 'poster.webp'));
    await sharp(output).resize(1200, 630, { fit: 'cover', position: 'centre' }).png().toFile(join(temporary, 'og.png'));
    for (const image of ['poster.webp', 'og.png']) renameSync(join(temporary, image), join(media, image));
    console.log(`Poster and Open Graph image written to ${media}`);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
