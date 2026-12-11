import { existsSync } from 'node:fs';
import { publicDir } from 'astro:config/server';

export function getFilmPoster(slug: string) {
  const path = 'media/' + slug + '/poster.webp';
  if (!existsSync(new URL(path, publicDir))) return undefined;
  return { src: '/' + path, width: 1600, height: 900 };
}
