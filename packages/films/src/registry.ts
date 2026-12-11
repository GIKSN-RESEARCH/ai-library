import type { ComponentType } from 'react';
import type { FilmTheme } from '@ai-library/design/film';
import type { FilmChapter, FilmCue } from './timing';

export type FilmInput = {
  shortTitle: string;
  year: number;
  chapters: FilmChapter[];
  transcript: FilmCue[];
  theme: FilmTheme;
  captions: boolean;
  narration: boolean;
  narrationSrc?: string;
  params: Record<string, number>;
};

const films = new Map<string, () => Promise<ComponentType<FilmInput>>>([
  ['dropout', () => import('./papers/dropout/Film').then(({ DropoutFilm }) => DropoutFilm)],
]);

export function hasFilm(slug: string) {
  return films.has(slug);
}

export function loadFilm(slug: string) {
  const load = films.get(slug);
  if (!load) return Promise.reject(new Error(`Missing composition for ${slug}`));
  return load();
}
